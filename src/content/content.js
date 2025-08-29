// Content script for AI Translation Extension

class TranslationOverlay {
  constructor() {
    this.overlay = null;
    this.selectionTimeout = null;
    this.isVisible = false;
    this.init();
  }

  init() {
    this.injectStyles();
    this.bindEvents();
  }

  injectStyles() {
    const css = `
      .ai-translation-overlay {
        position: absolute;
        background: rgba(0, 0, 0, 0.9);
        color: white;
        padding: 12px 16px;
        border-radius: 8px;
        font-size: 14px;
        max-width: 300px;
        z-index: 10000;
        pointer-events: none;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
        line-height: 1.4;
      }

      .ai-translation-overlay::before {
        content: '';
        position: absolute;
        top: -8px;
        left: 20px;
        width: 0;
        height: 0;
        border-left: 8px solid transparent;
        border-right: 8px solid transparent;
        border-bottom: 8px solid rgba(0, 0, 0, 0.9);
      }

      .ai-translation-translate-btn {
        position: absolute;
        background: #1a73e8;
        color: white;
        border: none;
        border-radius: 4px;
        padding: 8px 16px;
        font-size: 13px;
        cursor: pointer;
        pointer-events: auto;
        z-index: 10001;
        box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
        font-weight: 500;
        transition: all 0.2s ease;
      }

      .ai-translation-translate-btn:hover {
        background: #1557b0;
      }

      .ai-translation-loading {
        display: inline-flex;
        align-items: center;
        gap: 8px;
      }

      .ai-translation-spinner {
        width: 14px;
        height: 14px;
        border: 2px solid rgba(255, 255, 255, 0.3);
        border-radius: 50%;
        border-top-color: white;
        animation: ai-translation-spin 1s linear infinite;
      }

      @keyframes ai-translation-spin {
        to { transform: rotate(360deg); }
      }
    `;

    const style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);
  }

  bindEvents() {
    // Multiple event listeners for better cross-site compatibility
    document.addEventListener('mouseup', this.handleMouseUp.bind(this));
    document.addEventListener('click', this.handleClick.bind(this));
    document.addEventListener('keyup', this.handleKeyUp.bind(this));
    document.addEventListener('selectionchange', this.handleSelectionChange.bind(this));

    // Listen for messages from background script
    chrome.runtime.onMessage.addListener(this.handleBackgroundMessage.bind(this));
  }

  handleSelectionChange() {
    const selection = window.getSelection();
    if (selection.rangeCount > 0) {
      const range = selection.getRangeAt(0);
      const selectedText = selection.toString().trim();

      if (selectedText.length > 0) {
        // Clear existing timeout
        if (this.selectionTimeout) {
          clearTimeout(this.selectionTimeout);
        }

        // Show translate button after a brief delay
        this.selectionTimeout = setTimeout(() => {
          this.showTranslateButton(range, selectedText);
        }, 100);
      } else {
        this.hideElements();
      }
    }
  }

  handleClick(event) {
    // Check if click was on our elements
    if (event.target.closest('.ai-translation-translate-btn') ||
        event.target.closest('.ai-translation-overlay')) {
      return;
    }

    // Check for text selection
    setTimeout(() => {
      const selection = window.getSelection();
      const selectedText = selection.toString().trim();

      if (selectedText.length > 0) {
        try {
          const range = selection.getRangeAt(0);
          this.showTranslateButton(range, selectedText);
        } catch (error) {
          this.showTranslateButtonFallback(event, selectedText);
        }
      }
    }, 50);
  }

  handleKeyUp(event) {
    // Check for text selection on key events (Ctrl+C, etc.)
    if (event.ctrlKey || event.metaKey) {
      setTimeout(() => {
        const selection = window.getSelection();
        const selectedText = selection.toString().trim();

        if (selectedText.length > 0) {
          try {
            const range = selection.getRangeAt(0);
            this.showTranslateButton(range, selectedText);
          } catch (error) {
            this.showTranslateButtonFallback(event, selectedText);
          }
        }
      }, 100);
    }
  }

  showTranslateButtonFallback(event, selectedText) {
    // Fallback method when range.getBoudingClientRect() fails
    this.hideElements();

    const button = document.createElement('button');
    button.className = 'ai-translation-translate-btn';
    button.textContent = 'Translate';
    button.onclick = () => this.translateText(selectedText);

    // Position button near mouse cursor or as fallback
    const x = event.pageX || (event.clientX + window.scrollX) || 50;
    const y = event.pageY || (event.clientY + window.scrollY) || 50;

    button.style.left = `${Math.min(x, window.innerWidth - 80)}px`;
    button.style.top = `${Math.min(y - 50, window.innerHeight - 50)}px`;

    document.body.appendChild(button);
    this.translateButton = button;

    console.log('Using fallback button positioning');
  }

  handleMouseUp(event) {
    // Check if click was on our elements
    if (event.target.closest('.ai-translation-translate-btn') ||
        event.target.closest('.ai-translation-overlay')) {
      return;
    }

    // Use setTimeout to ensure selection is updated
    setTimeout(() => {
      const selection = window.getSelection();
      const selectedText = selection.toString().trim();

      if (selectedText.length > 0) {
        try {
          const range = selection.getRangeAt(0);
          this.showTranslateButton(range, selectedText);
        } catch (error) {
          console.log('Selection range error:', error);
          // Fallback: try to show button anyway
          this.showTranslateButtonFallback(event, selectedText);
        }
      }
    }, 10);
  }

  showTranslateButton(range, selectedText) {
    this.hideElements();

    const rect = range.getBoundingClientRect();
    const button = document.createElement('button');

    button.className = 'ai-translation-translate-btn';
    button.textContent = 'Translate';
    button.onclick = () => this.translateText(selectedText);

    // Position button near the selection
    button.style.left = `${rect.left + rect.width / 2 - 30}px`;
    button.style.top = `${rect.top - 40}px`;

    document.body.appendChild(button);
    this.translateButton = button;
  }

  async translateText(text) {
    if (!this.translateButton) return;

    // Show loading state
    this.translateButton.innerHTML = `
      <div class="ai-translation-loading">
        <div class="ai-translation-spinner"></div>
        <span>Translating...</span>
      </div>
    `;
    this.translateButton.disabled = true;

    try {
      // Send translation request to background script
      const response = await chrome.runtime.sendMessage({
        type: 'TRANSLATE',
        text: text
      });

      if (response.success) {
        this.showTranslation(response.translation, text);
      } else {
        this.showTranslation(`Error: ${response.error}`, text, true);
      }
    } catch (error) {
      this.showTranslation(`Error: ${error.message}`, text, true);
    }
  }

  showTranslation(translation, originalText, isError = false) {
    this.hideElements();

    const selection = window.getSelection();
    if (selection.rangeCount === 0) return;

    const range = selection.getRangeAt(0);
    const rect = range.getBoundingClientRect();

    const overlay = document.createElement('div');
    overlay.className = 'ai-translation-overlay';
    overlay.textContent = translation;

    if (isError) {
      overlay.style.background = 'rgba(220, 53, 69, 0.9)';
    }

    // Position overlay near the selection
    overlay.style.left = `${rect.left}px`;
    overlay.style.top = `${rect.bottom + 8}px`;

    // Ensure overlay stays within viewport
    const viewportWidth = window.innerWidth;
    if (parseInt(overlay.style.left) + 300 > viewportWidth) {
      overlay.style.left = `${viewportWidth - 320}px`;
    }

    document.body.appendChild(overlay);
    this.overlay = overlay;

    // Auto-hide after 5 seconds unless error
    if (!isError) {
      setTimeout(() => this.hideOverlay(), 5000);
    }
  }

  hideElements() {
    this.hideTranslateButton();
    this.hideOverlay();
  }

  hideTranslateButton() {
    if (this.translateButton) {
      this.translateButton.remove();
      this.translateButton = null;
    }
    if (this.selectionTimeout) {
      clearTimeout(this.selectionTimeout);
      this.selectionTimeout = null;
    }
  }

  hideOverlay() {
    if (this.overlay) {
      this.overlay.remove();
      this.overlay = null;
    }
  }

  handleBackgroundMessage(message) {
    switch (message.type) {
      case 'SHOW_TRANSLATION':
        this.showTranslation(message.translation, message.originalText);
        break;
      case 'SHOW_ERROR':
        this.showTranslation(`Error: ${message.error}`, '', true);
        break;
    }
  }
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    new TranslationOverlay();
  });
} else {
  new TranslationOverlay();
}
