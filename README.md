# AI Translation Extension

A Chrome extension that allows you to select text on any webpage and translate it instantly using AI APIs (OpenAI or xAI).

## Features

- **Text Selection Translation**: Select any text on a webpage and click the "Translate" button
- **AI-Powered**: Use OpenAI GPT or xAI Grok for high-quality translations
- **Multiple Languages**: Support for various target languages
- **Overlay Display**: Translations appear as floating overlays near selected text
- **Context Menu**: Right-click on selected text to translate
- **Popup Interface**: Quick access translation testing through extension icon
- **Settings Page**: Configure API keys and preferences

## Installation

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn
- Chrome browser

### Setup Steps

1. **Clone or download the extension files**

2. **Install dependencies**:
   ```bash
   cd chrome-translation-extension
   npm install
   ```

3. **Build the extension**:
   ```bash
   npm run build
   ```

4. **Create icons** (optional but recommended):
   - Create three PNG icons in `src/icons/`:
     - `icon16.png` (16x16 pixels)
     - `icon48.png` (48x48 pixels)
     - `icon128.png` (128x128 pixels)
   - Place them in the `src/icons/` directory

5. **Load in Chrome**:
   - Open Chrome and go to `chrome://extensions/`
   - Enable "Developer mode" (toggle in top-right)
   - Click "Load unpacked"
   - Select the `dist` folder from the extension directory

## Configuration

1. **Get API Keys**:
   - **OpenAI**: Go to [OpenAI API Keys](https://platform.openai.com/api-keys) and create a new key
   - **xAI**: Go to [xAI Console](https://console.x.ai/) and get your API key

2. **Configure Extension**:
   - Click the extension icon in Chrome toolbar
   - Click "Settings"
   - Select your preferred AI provider (OpenAI or xAI)
   - Enter your API key
   - Choose your default target language
   - Click "Save Settings"
   - Test the connection using "Test Connection" button

## 사용 방법 (Usage Guide)

### 1. 기본 설정 (필수)

**API 키 얻기:**
- **OpenAI 사용**: https://platform.openai.com/api-keys 에서 API 키 발급받기
- **xAI 사용**: https://console.x.ai/ 에서 API 키 발급받기

**설정하기:**
1. 크롬에서 확장프로그램 아이콘 클릭
2. **"⚙️ Settings"** 버튼 클릭
3. 원하는 AI 서비스 선택 (OpenAI 또는 xAI)
4. API 키 입력
5. 기본 번역 언어 설정 (예: 한국어)
6. **"Save Settings"** 버튼 클릭
7. **"Test Connection"** 버튼으로 연결 테스트

---

## Chrome 확장프로그램 설치 가이드 (크롬 설치 방법)

### 1단계: 프로젝트 준비
```bash
cd /Users/rock/Rockheung/chrome-translation-extension
npm install
npm run build
```

### 2단계: Chrome에서 확장프로그램 로드
```
1. Chrome 브라우저 열기
2. 주소창에 chrome://extensions/ 입력하고 Enter
3. 오른쪽 상단의 "개발자 모드" 토글 버튼 켜기
4. "압축해제된 확장프로그램을 로드합니다" 버튼 클릭
5. 프로젝트 폴더에서 dist 폴더 선택
6. 확장프로그램이 로드되면 툴바에 아이콘이 나타남
```

### 3단계: 설치 확인
- Chrome 툴바에서 새로운 확장프로그램 아이콘 확인
- `chrome://extensions/`에서 "AI Translation Extension"이 활성화 상태인지 확인
- 설정 버튼 클릭해서 옵션 페이지가 정상적으로 열리는지 확인

### 4단계: API 키 설정 (필수)
```
1. 확장프로그램 아이콘 클릭
2. "⚙️ Settings" 버튼 클릭
3. 원하는 AI 서비스 선택 (OpenAI 또는 xAI)
4. API 키 입력 (sk-로 시작하는 OpenAI 키 또는 xAI 키)
5. "Save Settings" 버튼 클릭
6. "Test Connection"으로 연결 테스트
```

---

## 사용 방법 (Usage Guide)

### 초기 설정 (필수 완료)

**API 키 얻기:**
- **OpenAI 사용**: https://platform.openai.com/api-keys 에서 API 키 발급받기
- **xAI 사용**: https://console.x.ai/ 에서 API 키 발급받기

**설정하기:**
1. 크롬에서 확장프로그램 아이콘 클릭
2. **"⚙️ Settings"** 버튼 클릭
3. 원하는 AI 서비스 선택 (OpenAI 또는 xAI)
4. API 키 입력
5. 기본 번역 언어 설정 (예: 한국어)
6. **"Save Settings"** 버튼 클릭
7. **"Test Connection"** 버튼으로 연결 테스트

---

### 2. 번역 사용 방법

#### 방법 1: 웹페이지에서 텍스트 선택
```
1. 웹페이지를 열고 텍스트를 드래그해서 선택
2. 파란색 "Translate" 버튼이 자동으로 나타남
3. 버튼을 클릭
4. 선택한 텍스트 근처에 번역 결과가 말풍선으로 표시됨
```

#### 방법 2: 우클릭으로 빠른 번역
```
1. 웹페이지에서 번역할 텍스트 선택
2. 마우스 우클릭
3. "Translate with AI" 메뉴 선택
4. 자동으로 번역된 결과가 오버레이로 표시됨
```

#### 방법 3: 팝업에서 빠른 테스트
```
1. 크롬 툴바에서 확장프로그램 아이콘 클릭
2. "Quick Test" 섹션에 번역할 텍스트 입력(예: "Hello, world!")
3. "Translate" 버튼 클릭
4. 아래에 즉시 번역 결과 표시
```

#### 방법 4: 다른 언어로 번역
```
1. 설정 페이지에서 기본 언어 변경
2. 또는 번역 함수에 다른 언어를 직접 지정
```

---

### 3. 예시 스크린샷 / 사용법

**첫 번째 방법 예시:**
- 뉴스 사이트에서 영어 기사를 읽고 있음
- "The company announced new features" 텍스트 선택
- 파란색 "Translate" 버튼 클릭
- ⬇️ "회사가 새로운 기능을 발표했다" 표시

**두 번째 방법 예시:**
- 블로그 글에서 독일어 단어 선택
- 우클릭 → "Translate with AI" 선택
- ⬇️ 한국어 번역 결과 표시

---

### 4. 사용 팁 (Tips)

💡 **좋은 번역 품질을 위한 팁:**
- 하나의 문장이나 구문을 완전히 선택하세요
- 너무 긴 텍스트보다는 적당한 길이의 텍스트가 좋습니다
- OpenAI보다 xAI가 빠른 응답 속도를 제공합니다

💡 **문제 해결:**
- 번역이 안되나요? 설정에서 API 키가 제대로 저장되었는지 확인하세요
- 버튼이 안보이나요? 페이지를 새로고침 해보세요
- API 오류가 발생하나요? 네트워크 연결과 API 키 유효성을 확인하세요

---

### 5. 운영 환경 배포 (Production)

개발 완료 후 배포하려면:
1. `npm install` 으로 의존성 설치
2. `npm run build` 로 프로덕션 빌드 생성
3. `dist` 폴더의 모든 파일을 크롬 웹스토어에 업로드하거나
4. 개인/팀에서 로컬 설치용으로 배포

## Development

### Development Build
```bash
npm run dev
```
This creates a development build with source maps and automatic rebuilding on file changes.

### Testing
```bash
npm test
```

### File Structure
```
chrome-translation-extension/
├── src/
│   ├── background/
│   │   └── background.js      # Service worker for API calls
│   ├── content/
│   │   ├── content.js         # Text selection and overlay logic
│   │   └── content.css        # Styles for translation overlay
│   ├── popup/
│   │   ├── popup.html         # Extension popup interface
│   │   └── popup.js           # Popup functionality
│   └── options/
│       ├── options.html       # Settings page
│       └── options.js         # Settings logic
├── dist/                      # Built extension files
├── webpack.config.js          # Build configuration
├── manifest.json             # Chrome extension manifest
└── package.json              # Node.js dependencies
```

## API Configuration

### OpenAI Configuration
- **Base URL**: https://api.openai.com/v1/chat/completions
- **Model**: GPT-3.5-turbo
- **API Key Format**: sk-... (starts with "sk-")
- **Token Limit**: 1000 tokens

### xAI Configuration
- **Base URL**: https://api.x.ai/v1/chat/completions
- **Model**: Grok Beta
- **API Key**: From xAI console
- **Token Limit**: 1000 tokens

## Troubleshooting

### Common Issues

1. **Extension not loading**:
   - Ensure all files are in the `dist` folder after building
   - Check Chrome developer console for errors
   - Verify manifest.json syntax

2. **Translation not working**:
   - Verify API key is correct and has proper permissions
   - Check internet connection
   - Test API key in settings page first
   - Check Chrome console for API request errors

3. **Button not appearing**:
   - Try refreshing the webpage
   - Ensure text selection is not empty
   - Check if content scripts are running (Chrome dev tools → Console)

4. **Settings not saving**:
   - Chrome storage permissions required
   - Check if extension has proper permissions

### Debug Mode
- Open Chrome DevTools on any webpage
- Check Console tab for extension-related messages
- Use Application → Storage to view saved settings

## Supported Languages

The extension supports all major languages including:
- English
- Korean
- Japanese
- Chinese
- Spanish
- French
- German
- Portuguese
- And many more...

## Privacy & Security

- API keys are stored locally in Chrome's secure storage
- Translation requests are sent directly to the selected AI provider
- No data is stored on external servers other than the AI provider's
- Extension only activates on user interaction

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is open source and available under the MIT License.

## Support

If you encounter issues:
1. Check the troubleshooting section above
2. Test with both OpenAI and xAI to isolate the problem
3. Check Chrome's extension management page for errors
4. Verify API key validity and permissions
