# Easy Apply

Open-source Chrome extension that auto-fills job application forms using your CV and the AI model of your choice.

## Features

- Upload your CV once (PDF or TXT), it stays in the extension
- Works on any job board: LinkedIn, Workday, Greenhouse, Lever, and more
- Choose your AI provider: DeepSeek, Qwen, Gemini, OpenAI, Claude, Ollama, or any OpenAI-compatible API
- Your API key and CV are stored locally — nothing is ever sent to our servers
- 100% open source

## Supported AI Providers

| Provider | Free tier | Notes |
|---|---|---|
| DeepSeek | Yes (very cheap) | Recommended — great quality, low cost |
| Qwen (Alibaba) | Yes | Free tier available |
| Gemini (Google) | Yes | Free tier available |
| OpenAI | No | Paid |
| Claude (Anthropic) | No | Paid |
| Ollama | Yes (local) | 100% offline, no API key needed |
| Custom | Varies | Any OpenAI-compatible endpoint |

## Installation (development)

### Prerequisites

- Node.js 18+
- npm or pnpm

### Steps

```bash
# Clone the repo
git clone https://github.com/your-username/easy-apply.git
cd easy-apply

# Install dependencies
npm install

# Build the extension
npm run build

# For live reload during development
npm run dev
```

Then load the extension in Chrome:

1. Open `chrome://extensions`
2. Enable **Developer mode** (top right toggle)
3. Click **Load unpacked**
4. Select the `dist/` folder

## Configuration

1. Click the extension icon in Chrome
2. Click **Settings & API Key** (or the ⚙ button)
3. Upload your CV (PDF recommended)
4. Select your AI provider and enter your API key
5. Save

### Getting API keys

- **DeepSeek**: [platform.deepseek.com](https://platform.deepseek.com) — register and create a key
- **Qwen**: [dashscope.aliyuncs.com](https://dashscope.aliyuncs.com) — Alibaba Cloud account required
- **Gemini**: [aistudio.google.com](https://aistudio.google.com) — free key, no billing required
- **OpenAI**: [platform.openai.com](https://platform.openai.com)
- **Ollama**: No key needed — just [install Ollama](https://ollama.com) and run `ollama pull llama3`

## Usage

1. Navigate to a job application page
2. Click the **Easy Apply** icon in your browser toolbar
3. Click **Fill This Page**
4. The extension detects all form fields and asks the AI to fill them using your CV
5. Review the filled values and submit

## Project structure

```
src/
├── popup/          # Extension popup (click on icon)
├── options/        # Settings page
├── content/        # Content script (runs on every page)
├── background/     # Service worker (calls AI API)
└── lib/
    ├── ai.ts           # OpenAI-compatible API client
    ├── cv-parser.ts    # PDF/text extraction
    ├── form-detector.ts # Form field detection
    ├── providers.ts    # AI provider configs
    └── storage.ts      # chrome.storage wrapper
```

## Contributing

PRs welcome. Please open an issue first for large changes.

## License

MIT
