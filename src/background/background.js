// Background service worker for AI Translation Extension

class TranslationService {
  constructor() {
    this.supportedProviders = {
      'openai': {
        apiUrl: 'https://api.openai.com/v1/chat/completions',
        model: 'gpt-3.5-turbo',
        maxTokens: 1000
      },
      'xai': {
        apiUrl: 'https://api.x.ai/v1/chat/completions',
        model: 'grok-beta',
        maxTokens: 1000
      }
    };
  }

  async translate(text, targetLanguage = 'english', sourceLanguage = 'auto') {
    try {
      const settings = await this.getSettings();

      if (!settings.apiKey || !settings.provider) {
        throw new Error('API key or provider not configured');
      }

      const provider = this.supportedProviders[settings.provider];
      if (!provider) {
        throw new Error('Unsupported translation provider');
      }

      const requestBody = this.buildRequestBody(text, targetLanguage, sourceLanguage, provider, settings);
      const response = await this.makeApiRequest(provider.apiUrl, requestBody, settings.apiKey);

      return this.parseResponse(response);
    } catch (error) {
      console.error('Translation error:', error);
      throw error;
    }
  }

  async getSettings() {
    return new Promise((resolve) => {
      chrome.storage.sync.get(['apiKey', 'provider'], (result) => {
        resolve({
          apiKey: result.apiKey || '',
          provider: result.provider || 'openai'
        });
      });
    });
  }

  buildRequestBody(text, targetLanguage, sourceLanguage, provider, settings) {
    const systemMessage = `You are a professional translator. Translate the following text to ${targetLanguage}. ${sourceLanguage !== 'auto' ? `The source language is ${sourceLanguage}.` : ''} Only provide the translation, no additional explanations or notes.`;

    return {
      model: provider.model,
      messages: [
        {
          role: 'system',
          content: systemMessage
        },
        {
          role: 'user',
          content: text
        }
      ],
      max_tokens: provider.maxTokens
    };
  }

  async makeApiRequest(url, body, apiKey) {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify(body)
    });

    if (!response.ok) {
      throw new Error(`API request failed: ${response.status}`);
    }

    return response.json();
  }

  parseResponse(response) {
    if (!response.choices || !response.choices[0] || !response.choices[0].message) {
      throw new Error('Invalid API response format');
    }

    return response.choices[0].message.content.trim();
  }
}

const translationService = new TranslationService();

// Handle translation requests from content scripts
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === 'TRANSLATE') {
    (async () => {
      try {
        const translation = await translationService.translate(
          request.text,
          request.targetLanguage,
          request.sourceLanguage
        );
        sendResponse({ success: true, translation });
      } catch (error) {
        sendResponse({ success: false, error: error.message });
      }
    })();
    return true; // Keep message channel open for async response
  }
});

// Handle extension installation
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: 'translate-selection',
    title: 'Translate with AI',
    contexts: ['selection']
  });
});

// Handle context menu clicks
chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId === 'translate-selection' && info.selectionText) {
    try {
      const translation = await translationService.translate(info.selectionText);

      // Send translation to content script to display
      chrome.tabs.sendMessage(tab.id, {
        type: 'SHOW_TRANSLATION',
        translation: translation,
        originalText: info.selectionText
      });
    } catch (error) {
      chrome.tabs.sendMessage(tab.id, {
        type: 'SHOW_ERROR',
        error: error.message
      });
    }
  }
});
