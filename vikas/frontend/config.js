// Configuration loader that pulls values from an optional `.env` file
// and exposes them globally so the design can be rethemed without code changes.
(function() {
    const ENV_FILE_PATH = './.env';

    if (typeof window !== 'undefined') {
        window.CONFIG_READY = new Promise((resolve) => {
            window.CONFIG_READY_RESOLVE = resolve;
        });
    }

    function parseEnv(text) {
        const result = {};
        text.split('\n').forEach(line => {
            const trimmed = line.trim();
            if (!trimmed || trimmed.startsWith('#')) {
                return;
            }
            const [rawKey, ...rest] = trimmed.split('=');
            if (!rawKey) return;
            const key = rawKey.trim();
            const value = rest.join('=').trim().replace(/^"(.*)"$/, '$1').replace(/^'(.*)'$/, '$1');
            result[key] = value;
        });
        return result;
    }

    async function loadEnvFile() {
        if (typeof fetch === 'undefined') {
            return {};
        }
        try {
            const response = await fetch(ENV_FILE_PATH, { cache: 'no-store' });
            if (!response.ok) {
                return {};
            }
            const text = await response.text();
            return parseEnv(text);
        } catch (error) {
            console.warn('Unable to load .env configuration:', error);
            return {};
        }
    }

    function getEnvValue(key, defaultValue, envSource) {
        if (envSource && envSource[key] !== undefined) {
            return envSource[key];
        }
        if (typeof process !== 'undefined' && process.env && process.env[key]) {
            return process.env[key];
        }
        if (typeof window !== 'undefined' && window.env && window.env[key]) {
            return window.env[key];
        }
        return defaultValue;
    }

    function buildConfig(envSource) {
        const config = {
            BACKEND_API_URL: getEnvValue('BACKEND_API_URL', 'http://localhost:3000', envSource),
            APP_NAME: getEnvValue('APP_NAME', 'Chat Interface', envSource),
            LOGO_URL: getEnvValue('LOGO_URL', 'https://via.placeholder.com/40', envSource),
            WELCOME_TITLE: getEnvValue('WELCOME_TITLE', 'Welcome!', envSource),
            WELCOME_TEXT: getEnvValue('WELCOME_TEXT', 'Start a conversation by typing a message or upload a PDF file.', envSource),
            PRIMARY_COLOR: getEnvValue('PRIMARY_COLOR', '#4a90e2', envSource),
            SECONDARY_COLOR: getEnvValue('SECONDARY_COLOR', '#50c878', envSource),
            BACKGROUND_COLOR: getEnvValue('BACKGROUND_COLOR', '#ffffff', envSource),
            SIDEBAR_BG: getEnvValue('SIDEBAR_BG', '#f5f5f5', envSource),
            TEXT_COLOR: getEnvValue('TEXT_COLOR', '#333333', envSource),
            TEXT_SECONDARY: getEnvValue('TEXT_SECONDARY', '#666666', envSource),
            BORDER_COLOR: getEnvValue('BORDER_COLOR', '#e0e0e0', envSource),
            INPUT_BG: getEnvValue('INPUT_BG', '#ffffff', envSource),
            MESSAGE_USER_BG: getEnvValue('MESSAGE_USER_BG', '#4a90e2', envSource),
            MESSAGE_BOT_BG: getEnvValue('MESSAGE_BOT_BG', '#f0f0f0', envSource),
            MESSAGE_USER_TEXT: getEnvValue('MESSAGE_USER_TEXT', '#ffffff', envSource),
            MESSAGE_BOT_TEXT: getEnvValue('MESSAGE_BOT_TEXT', '#333333', envSource),
            HOVER_COLOR: getEnvValue('HOVER_COLOR', '#e8e8e8', envSource),
            FONT_FAMILY: getEnvValue('FONT_FAMILY', "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif", envSource),
            FONT_SIZE_BASE: getEnvValue('FONT_SIZE_BASE', '16px', envSource),
            BORDER_RADIUS: getEnvValue('BORDER_RADIUS', '8px', envSource),
            CHAT_HISTORY_TITLE: getEnvValue('CHAT_HISTORY_TITLE', 'Chat History', envSource),
            SETTINGS_TEXT: getEnvValue('SETTINGS_TEXT', 'Settings', envSource),
            THEME_LABEL: getEnvValue('THEME_LABEL', 'Dark Mode', envSource),
            SEARCH_PLACEHOLDER: getEnvValue('SEARCH_PLACEHOLDER', 'Search chats...', envSource),
            INPUT_PLACEHOLDER: getEnvValue('INPUT_PLACEHOLDER', 'Type your message...', envSource),
            SETTINGS_MODAL_TITLE: getEnvValue('SETTINGS_MODAL_TITLE', 'Settings', envSource),
            SETTINGS_INFO: getEnvValue('SETTINGS_INFO', 'Configure your chat preferences here.', envSource),
            DARK_BACKGROUND_COLOR: getEnvValue('DARK_BACKGROUND_COLOR', '#1a1a1a', envSource),
            DARK_SIDEBAR_BG: getEnvValue('DARK_SIDEBAR_BG', '#2d2d2d', envSource),
            DARK_TEXT_COLOR: getEnvValue('DARK_TEXT_COLOR', '#e0e0e0', envSource),
            DARK_TEXT_SECONDARY: getEnvValue('DARK_TEXT_SECONDARY', '#b0b0b0', envSource),
            DARK_BORDER_COLOR: getEnvValue('DARK_BORDER_COLOR', '#404040', envSource),
            DARK_INPUT_BG: getEnvValue('DARK_INPUT_BG', '#2d2d2d', envSource),
            DARK_MESSAGE_BOT_BG: getEnvValue('DARK_MESSAGE_BOT_BG', '#3a3a3a', envSource),
            DARK_MESSAGE_BOT_TEXT: getEnvValue('DARK_MESSAGE_BOT_TEXT', '#e0e0e0', envSource),
            DARK_HOVER_COLOR: getEnvValue('DARK_HOVER_COLOR', '#404040', envSource),
        };
        return config;
    }

    function applyConfig(config) {
        const root = document.documentElement;
        root.style.setProperty('--primary-color', config.PRIMARY_COLOR);
        root.style.setProperty('--secondary-color', config.SECONDARY_COLOR);
        root.style.setProperty('--background-color', config.BACKGROUND_COLOR);
        root.style.setProperty('--sidebar-bg', config.SIDEBAR_BG);
        root.style.setProperty('--text-color', config.TEXT_COLOR);
        root.style.setProperty('--text-secondary', config.TEXT_SECONDARY);
        root.style.setProperty('--border-color', config.BORDER_COLOR);
        root.style.setProperty('--input-bg', config.INPUT_BG);
        root.style.setProperty('--message-user-bg', config.MESSAGE_USER_BG);
        root.style.setProperty('--message-bot-bg', config.MESSAGE_BOT_BG);
        root.style.setProperty('--message-user-text', config.MESSAGE_USER_TEXT);
        root.style.setProperty('--message-bot-text', config.MESSAGE_BOT_TEXT);
        root.style.setProperty('--hover-color', config.HOVER_COLOR);
        root.style.setProperty('--font-family', config.FONT_FAMILY);
        root.style.setProperty('--font-size-base', config.FONT_SIZE_BASE);
        root.style.setProperty('--border-radius', config.BORDER_RADIUS);

        const appNameEl = document.getElementById('app-name');
        if (appNameEl) appNameEl.textContent = config.APP_NAME;

        const pageTitleEl = document.getElementById('page-title');
        if (pageTitleEl) pageTitleEl.textContent = config.APP_NAME;

        const logoImgEl = document.getElementById('logo-img');
        if (logoImgEl) logoImgEl.src = config.LOGO_URL;

        const welcomeTitleEl = document.getElementById('welcome-title');
        if (welcomeTitleEl) welcomeTitleEl.textContent = config.WELCOME_TITLE;

        const welcomeTextEl = document.getElementById('welcome-text');
        if (welcomeTextEl) welcomeTextEl.textContent = config.WELCOME_TEXT;

        const chatHistoryTitleEl = document.getElementById('chat-history-title');
        if (chatHistoryTitleEl) chatHistoryTitleEl.textContent = config.CHAT_HISTORY_TITLE;

        const settingsTextEl = document.getElementById('settings-text');
        if (settingsTextEl) settingsTextEl.textContent = config.SETTINGS_TEXT;

        const themeLabelEl = document.getElementById('theme-label');
        if (themeLabelEl) themeLabelEl.textContent = config.THEME_LABEL;

        const searchInputEl = document.getElementById('search-input');
        if (searchInputEl) searchInputEl.placeholder = config.SEARCH_PLACEHOLDER;

        const chatInputEl = document.getElementById('chat-input');
        if (chatInputEl) chatInputEl.placeholder = config.INPUT_PLACEHOLDER;

        const settingsModalTitleEl = document.getElementById('settings-modal-title');
        if (settingsModalTitleEl) settingsModalTitleEl.textContent = config.SETTINGS_MODAL_TITLE;

        const settingsInfoEl = document.getElementById('settings-info');
        if (settingsInfoEl) settingsInfoEl.textContent = config.SETTINGS_INFO;
    }

    function attachThemeHelpers(config) {
        config.applyDarkTheme = function() {
            const root = document.documentElement;
            root.style.setProperty('--background-color', config.DARK_BACKGROUND_COLOR);
            root.style.setProperty('--sidebar-bg', config.DARK_SIDEBAR_BG);
            root.style.setProperty('--text-color', config.DARK_TEXT_COLOR);
            root.style.setProperty('--text-secondary', config.DARK_TEXT_SECONDARY);
            root.style.setProperty('--border-color', config.DARK_BORDER_COLOR);
            root.style.setProperty('--input-bg', config.DARK_INPUT_BG);
            root.style.setProperty('--message-bot-bg', config.DARK_MESSAGE_BOT_BG);
            root.style.setProperty('--message-bot-text', config.DARK_MESSAGE_BOT_TEXT);
            root.style.setProperty('--hover-color', config.DARK_HOVER_COLOR);
        };

        config.applyLightTheme = function() {
            const root = document.documentElement;
            root.style.setProperty('--background-color', config.BACKGROUND_COLOR);
            root.style.setProperty('--sidebar-bg', config.SIDEBAR_BG);
            root.style.setProperty('--text-color', config.TEXT_COLOR);
            root.style.setProperty('--text-secondary', config.TEXT_SECONDARY);
            root.style.setProperty('--border-color', config.BORDER_COLOR);
            root.style.setProperty('--input-bg', config.INPUT_BG);
            root.style.setProperty('--message-bot-bg', config.MESSAGE_BOT_BG);
            root.style.setProperty('--message-bot-text', config.MESSAGE_BOT_TEXT);
            root.style.setProperty('--hover-color', config.HOVER_COLOR);
        };

        return config;
    }

    async function initializeConfig() {
        const envFromFile = await loadEnvFile();
        const existingEnv = (typeof window !== 'undefined' && window.env) ? window.env : {};
        const mergedEnv = { ...existingEnv, ...envFromFile };

        if (typeof window !== 'undefined') {
            window.env = mergedEnv;
        }

        const config = attachThemeHelpers(buildConfig(mergedEnv));

        if (typeof window !== 'undefined') {
            window.CONFIG = config;
        }

        const apply = () => applyConfig(config);
        if (typeof document !== 'undefined') {
            if (document.readyState === 'loading') {
                document.addEventListener('DOMContentLoaded', apply, { once: true });
            } else {
                apply();
            }
        }

        if (typeof window !== 'undefined' && window.CONFIG_READY_RESOLVE) {
            window.CONFIG_READY_RESOLVE(config);
            delete window.CONFIG_READY_RESOLVE;
        }
    }

    initializeConfig();
})();

