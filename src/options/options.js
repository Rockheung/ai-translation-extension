// Options page functionality for AI Translation Extension

class OptionsManager {
  constructor() {
    this.form = document.getElementById('settings-form');
    this.toggleVisibilityBtn = document.getElementById('toggle-visibility');
    this.testConnectionBtn = document.getElementById('test-connection');
    this.messageContainer = document.getElementById('message-container');

    this.init();
  }

  init() {
    this.loadSettings();
    this.bindEvents();
    this.updateLinks();
  }

  bindEvents() {
    this.form.addEventListener('submit', this.handleSave.bind(this));
    this.toggleVisibilityBtn.addEventListener('click', this.toggleApiKeyVisibility.bind(this));
    this.testConnectionBtn.addEventListener('click', this.handleTestConnection.bind(this));

    // Update links when provider changes
    document.getElementById('provider').addEventListener('change', this.updateLinks.bind(this));
  }

  async loadSettings() {
    try {
      const result = await chrome.storage.sync.get(['apiKey', 'provider', 'targetLanguage']);

      document.getElementById('api-key').value = result.apiKey || '';
      document.getElementById('provider').value = result.provider || 'openai';
      document.getElementById('target-language').value = result.targetLanguage || 'english';

      this.updateLinks();
    } catch (error) {
      console.error('Failed to load settings:', error);
      this.showMessage('Failed to load settings', 'error');
    }
  }

  async handleSave(event) {
    event.preventDefault();

    const provider = document.getElementById('provider').value;
    const apiKey = document.getElementById('api-key').value.trim();
    const targetLanguage = document.getElementById('target-language').value;

    // Basic validation
    if (!apiKey) {
      this.showMessage('Please enter an API key', 'error');
      return;
    }

    try {
      // Validate API key format (basic check)
      if (provider === 'openai' && !apiKey.startsWith('sk-')) {
        this.showMessage('OpenAI API key should start with "sk-"', 'error');
        return;
      }

      await chrome.storage.sync.set({
        provider: provider,
        apiKey: apiKey,
        targetLanguage: targetLanguage
      });

      this.showMessage('Settings saved successfully!', 'success');
    } catch (error) {
      console.error('Failed to save settings:', error);
      this.showMessage('Failed to save settings', 'error');
    }
  }

  async handleTestConnection() {
    const provider = document.getElementById('provider').value;
    const apiKey = document.getElementById('api-key').value.trim();

    if (!apiKey) {
      this.showMessage('Please enter an API key before testing', 'error');
      return;
    }

    this.testConnectionBtn.disabled = true;
    this.testConnectionBtn.textContent = 'Testing...';

    try {
      // Test with a simple translation request
      const response = await this.testApiConnection(provider, apiKey, 'Hello world');

      if (response.success) {
        this.showMessage('Connection successful! Translation: ' + response.translation, 'success');
      } else {
        this.showMessage('Connection failed: ' + response.error, 'error');
      }
    } catch (error) {
      this.showMessage('Connection test failed: ' + error.message, 'error');
    } finally {
      this.testConnectionBtn.disabled = false;
      this.testConnectionBtn.textContent = 'Test Connection';
    }
  }

  async testApiConnection(provider, apiKey, testText) {
    return new Promise((resolve) => {
      // Use the background script to test the connection
      chrome.runtime.sendMessage({
        type: 'TRANSLATE',
        text: testText,
        targetLanguage: 'korean'
      }, (response) => {
        if (chrome.runtime.lastError) {
          resolve({
            success: false,
            error: chrome.runtime.lastError.message
          });
        } else {
          resolve(response);
        }
      });
    });
  }

  toggleApiKeyVisibility() {
    const apiKeyInput = document.getElementById('api-key');

    if (apiKeyInput.type === 'password') {
      apiKeyInput.type = 'text';
      this.toggleVisibilityBtn.textContent = 'Hide';
    } else {
      apiKeyInput.type = 'password';
      this.toggleVisibilityBtn.textContent = 'Show';
    }
  }

  updateLinks() {
    const provider = document.getElementById('provider').value;
    const openaiLink = document.getElementById('openai-link');
    const xaiLink = document.getElementById('xai-link');

    if (provider === 'openai') {
      openaiLink.href = 'https://platform.openai.com/api-keys';
      openaiLink.style.display = 'inline';
      xaiLink.style.display = 'none';
    } else {
      xaiLink.href = 'https://console.x.ai/';
      openaiLink.style.display = 'none';
      xaiLink.style.display = 'inline';
    }
  }

  showMessage(text, type) {
    // Clear existing message
    this.messageContainer.innerHTML = '';

    const message = document.createElement('div');
    message.className = `message ${type}`;
    message.textContent = text;

    this.messageContainer.appendChild(message);

    // Auto-hide success messages after 5 seconds
    if (type === 'success') {
      setTimeout(() => {
        message.remove();
      }, 5000);
    }
  }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  new OptionsManager();
});
