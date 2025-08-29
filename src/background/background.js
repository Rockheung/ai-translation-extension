// Background service worker for AI Translation Extension
// Minimal version to avoid Chrome Manifest V3 registration issues

// Simple settings storage helper
function getSettings() {
  return new Promise((resolve) => {
    chrome.storage.sync.get(['apiKey', 'provider'], (result) => {
      resolve({
        apiKey: result.apiKey || '',
        provider: result.provider || 'openai'
      });
    });
  });
}

// Simple translation function
async function translateText(text) {
  try {
    const settings = await getSettings();

    if (!settings.apiKey) {
      throw new Error('API key not configured');
    }

    let apiUrl, model;
    if (settings.provider === 'xai') {
      apiUrl = 'https://api.x.ai/v1/chat/completions';
      model = 'grok-beta';
    } else {
      apiUrl = 'https://api.openai.com/v1/chat/completions';
      model = 'gpt-3.5-turbo';
    }

    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${settings.apiKey}`
      },
      body: JSON.stringify({
        model: model,
        messages: [
          {
            role: 'system',
            content: 'You are a professional translator. Translate the following text to Korean. Only provide the translation, no additional explanations or notes.'
          },
          {
            role: 'user',
            content: text
          }
        ],
        max_tokens: 1000
      })
    });

    if (!response.ok) {
      throw new Error(`API request failed: ${response.status}`);
    }

    const data = await response.json();

    if (!data.choices || !data.choices[0] || !data.choices[0].message) {
      throw new Error('Invalid API response');
    }

    return data.choices[0].message.content.trim();

  } catch (error) {
    console.error('Translation error:', error);
    throw error;
  }
}

// Message handler
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === 'TRANSLATE') {
    // Handle async response
    translateText(request.text)
      .then((translation) => {
        sendResponse({ success: true, translation: translation });
      })
      .catch((error) => {
        sendResponse({ success: false, error: error.message });
      });

    return true; // Keep message channel open
  }

  return false;
});

// Installation handler
chrome.runtime.onInstalled.addListener(() => {
  console.log('AI Translation Extension installed');

  // Simple context menu (optional)
  try {
    chrome.contextMenus.create({
      id: 'translate-selection',
      title: 'Translate with AI',
      contexts: ['selection']
    });
  } catch (error) {
    console.log('Context menu not supported:', error);
  }
});

// Context menu handler (only if permission is available)
if (chrome.contextMenus && chrome.contextMenus.onClicked) {
  chrome.contextMenus.onClicked.addListener(async (info, tab) => {
    console.log('🎯 Context menu clicked:', info.menuItemId, 'Selected text:', info.selectionText);

    if (info.menuItemId === 'translate-selection' && info.selectionText) {
      try {
        console.log('📝 Starting context menu translation for:', info.selectionText);
        const translation = await translateText(info.selectionText);
        console.log('✅ Context menu translation successful:', translation);

        console.log('📨 Sending translation result to content script');
        chrome.tabs.sendMessage(tab.id, {
          type: 'SHOW_TRANSLATION',
          translation: translation,
          originalText: info.selectionText
        });
      } catch (error) {
        console.error('❌ Context menu translation failed:', error.message);
        chrome.tabs.sendMessage(tab.id, {
          type: 'SHOW_ERROR',
          error: error.message
        });
      }
    }
  });
}

// Keep service worker alive (important for Manifest V3)
chrome.runtime.onStartup.addListener(() => {
  console.log('AI Translation Extension started');
});

console.log('Background service worker loaded successfully');
