# Frontend Chat Interface

A fully client-side chat UI inspired by ChatGPT, Gemini, and Claude. It connects to the backend PDF-processing API and can be re-themed or rebranded entirely via configuration.

## Tech Stack
- HTML5
- CSS3 with custom properties
- Vanilla JavaScript (ES6+)
- LocalStorage for persistence

No build tools or frameworks are required.

## Features
- Welcome screen on initial load
- Chat composer with simulated assistant responses
- PDF upload button that calls the backend API at `CONFIG.BACKEND_API_URL`
- Sidebar with chat history, search, pinning, and delete actions
- Settings modal and light/dark theme toggle
- All text, colors, and layout tokens are configurable through `config.js` or the `.env` file

## Getting Started

### 1. Serve the static files
Browsers block fetches when using the `file://` protocol, so run a simple HTTP server from the `frontend/` directory using **any one** of these options:

#### Option A: Python 3
```bash
cd frontend
python -m http.server 8000
```

#### Option B: Node.js (http-server)
```bash
cd frontend
npx http-server -p 8000
```
Or install globally:
```bash
npm install -g http-server
http-server -p 8000
```

#### Option C: PHP
```bash
cd frontend
php -S localhost:8000
```

#### Option D: VS Code Live Server
- Install the "Live Server" extension
- Right-click `index.html` → **Open with Live Server**

### 2. Open the app
Visit `http://localhost:8000` in your browser. The UI boots instantly because everything runs locally in the browser.

### 3. Point to your backend
Ensure the backend is running (default `http://localhost:3000`). The frontend reads the API URL from `CONFIG.BACKEND_API_URL` in `config.js`. Update it if your backend runs elsewhere.

### 4. Configure via `.env`
Create a `.env` file inside `frontend/` (same folder as `index.html`) and tweak any values you need. Everything in the UI—branding, copy, colors, fonts, spacing—can be overridden here.

```env
# API
BACKEND_API_URL=http://localhost:3000

# Branding
APP_NAME=Chat Interface
LOGO_URL=https://via.placeholder.com/40

# Welcome text
WELCOME_TITLE=Welcome!
WELCOME_TEXT=Start a conversation by typing a message or upload a PDF file.

# Light theme
PRIMARY_COLOR=#4a90e2
SECONDARY_COLOR=#50c878
BACKGROUND_COLOR=#ffffff
SIDEBAR_BG=#f5f5f5
TEXT_COLOR=#333333
TEXT_SECONDARY=#666666
BORDER_COLOR=#e0e0e0
INPUT_BG=#ffffff
MESSAGE_USER_BG=#4a90e2
MESSAGE_BOT_BG=#f0f0f0
MESSAGE_USER_TEXT=#ffffff
MESSAGE_BOT_TEXT=#333333
HOVER_COLOR=#e8e8e8

# Typography & layout
FONT_FAMILY='Segoe UI', Tahoma, Geneva, Verdana, sans-serif
FONT_SIZE_BASE=16px
BORDER_RADIUS=8px

# Labels / copy
CHAT_HISTORY_TITLE=Chat History
SETTINGS_TEXT=Settings
THEME_LABEL=Dark Mode
SEARCH_PLACEHOLDER=Search chats...
INPUT_PLACEHOLDER=Type your message...
SETTINGS_MODAL_TITLE=Settings
SETTINGS_INFO=Configure your chat preferences here.

# Dark theme overrides
DARK_BACKGROUND_COLOR=#1a1a1a
DARK_SIDEBAR_BG=#2d2d2d
DARK_TEXT_COLOR=#e0e0e0
DARK_TEXT_SECONDARY=#b0b0b0
DARK_BORDER_COLOR=#404040
DARK_INPUT_BG=#2d2d2d
DARK_MESSAGE_BOT_BG=#3a3a3a
DARK_MESSAGE_BOT_TEXT=#e0e0e0
DARK_HOVER_COLOR=#404040
```

> The app automatically fetches `.env` on page load (with `cache: no-store`) and applies overrides without rebuilding or redeploying the code.

## Configuration (`config.js`)
`config.js` exposes a `CONFIG` object that drives the entire UI:
- Branding: `APP_NAME`, `LOGO_URL`
- Messaging: `WELCOME_TITLE`, `WELCOME_TEXT`, button labels, placeholders
- Colors and typography for both light and dark themes
- Theme toggle behavior (`CONFIG.applyLightTheme`, `CONFIG.applyDarkTheme`)

You can edit values directly or inject them via environment variables when bundling the project.

## PDF Upload Flow
1. Click the green PDF button next to the composer
2. Choose a `.pdf` file (max 100 MB)
3. The frontend uploads it to `/api/process-pdf` on the backend
4. The response (tags, summary, suggested filename) is rendered inside the chat history

If the backend is unreachable, an error message is shown in the conversation.

## Project Structure
```
frontend/
├── index.html      # App shell
├── styles.css      # Layout and themes
├── app.js          # Chat logic, storage, PDF upload
├── config.js       # All configurable values
└── README.md       # This guide
```

## Development Tips
- Refresh the browser after editing `config.js` or `.env` to see changes
- Clear `localStorage` from dev tools if you want to reset chat history and theme selection
- Replace `generateBotResponse` in `app.js` with real API calls for production

## Troubleshooting
- **No response after upload** → Confirm backend is running and `CONFIG.BACKEND_API_URL` is correct
- **CORS errors** → Serve files over HTTP instead of double-clicking `index.html`
- **Theme stuck** → Run `localStorage.removeItem('theme')` in the browser console

## License
This frontend is provided under the ISC License (see project root README).
