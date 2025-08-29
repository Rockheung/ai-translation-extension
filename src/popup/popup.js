// Popup functionality for AI Translation Extension

class PopupManager {
  constructor() {
    this.testInput = document.getElementById('test-input');
    this.testBtn = document.getElementById('test-btn');
    this.testResult = document.getElementById('test-result');
    this.statusElement = document.getElementById('status');

    this.init();
  }

  init() {
    this.bindEvents();
    this.checkConfiguration();
  }

  bindEvents() {
    // Test translation events
    this.testBtn.addEventListener('click', this.handleTestTranslation.bind(this));
    this.testInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        this.handleTestTranslation();
      }
    });

    // Menu button events
    const settingsBtn = document.getElementById('settings-btn');
    const helpBtn = document.getElementById('help-btn');
    const optionsBtn = document.getElementById('options-btn');

    if (settingsBtn) {
      settingsBtn.addEventListener('click', this.openSettings.bind(this));
    }
    if (helpBtn) {
      helpBtn.addEventListener('click', this.openHelp.bind(this));
    }
    if (optionsBtn) {
      optionsBtn.addEventListener('click', this.openOptions.bind(this));
    }
  }

  async checkConfiguration() {
    try {
      const result = await chrome.storage.sync.get(['apiKey', 'provider']);
      const hasConfig = result.apiKey && result.provider;

      this.statusElement.textContent = hasConfig
        ? '✓ Configured'
        : '⚠️ Setup required';
      this.statusElement.className = hasConfig ? 'status configured' : 'status not-configured';

      if (!hasConfig) {
        this.testBtn.disabled = true;
        this.testInput.disabled = true;
        this.testResult.textContent = 'Please configure your API key in settings.';
      }
    } catch (error) {
      console.error('Failed to check configuration:', error);
      this.statusElement.textContent = '⚠️ Error checking status';
      this.statusElement.className = 'status not-configured';
    }
  }

  async handleTestTranslation() {
    const text = this.testInput.value.trim();
    if (!text) {
      this.showResult('Please enter text to translate', 'error');
      return;
    }

    this.setLoading(true);

    try {
      const response = await chrome.runtime.sendMessage({
        type: 'TRANSLATE',
        text: text,
        targetLanguage: 'korean' // Default test language
      });

      if (response.success) {
        this.showResult(response.translation, 'success');
      } else {
        this.showResult(`Error: ${response.error}`, 'error');
      }
    } catch (error) {
      this.showResult(`Error: ${error.message}`, 'error');
    } finally {
      this.setLoading(false);
    }
  }

  showResult(message, type) {
    this.testResult.textContent = message;
    this.testResult.className = type === 'error' ? 'error' : '';
  }

  setLoading(isLoading) {
    if (isLoading) {
      this.testBtn.disabled = true;
      this.testBtn.innerHTML = '<div class="loading"><div class="spinner"></div><span>Translating...</span></div>';
      this.testInput.disabled = true;
    } else {
      this.testBtn.disabled = false;
      this.testBtn.textContent = 'Translate';
      this.testInput.disabled = false;
    }
  }

  openSettings() {
    chrome.runtime.openOptionsPage();
    window.close();
  }

  openHelp() {
    // Open a help URL or documentation
    chrome.tabs.create({
      url: chrome.runtime.getURL('help/help.html') || 'https://github.com/rockheung/chrome-ai-translation-extension'
    });
    window.close();
  }

  openOptions() {
    // This opens the same as openSettings() for now
    this.openSettings();
  }
}

// Global functions for HTML onclick handlers
function openSettings() {
  chrome.runtime.openOptionsPage();
  window.close();
}

function openHelp() {
  // Open a help URL or documentation
  chrome.tabs.create({
    url: chrome.runtime.getURL('help/help.html') || 'https://github.com/rockheung/chrome-ai-translation-extension'
  });
  window.close();
}

function openOptions() {
  // This opens the same as openSettings() for now
  openSettings();
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  new PopupManager();
});
