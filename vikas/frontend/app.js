// Chat Application Logic

class ChatApp {
    constructor() {
        this.chats = this.loadChatsFromStorage();
        this.currentChatId = null;
        this.searchQuery = '';
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.renderChatHistory();
        this.loadTheme();
    }

    setupEventListeners() {
        // Send button
        const sendBtn = document.getElementById('send-btn');
        const chatInput = document.getElementById('chat-input');

        sendBtn.addEventListener('click', () => this.sendMessage());
        
        chatInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.sendMessage();
            }
        });

        // Auto-resize textarea
        chatInput.addEventListener('input', () => {
            chatInput.style.height = 'auto';
            chatInput.style.height = Math.min(chatInput.scrollHeight, 150) + 'px';
        });

        // Search
        const searchInput = document.getElementById('search-input');
        searchInput.addEventListener('input', (e) => {
            this.searchQuery = e.target.value.toLowerCase();
            this.renderChatHistory();
        });

        // Settings modal
        const settingsBtn = document.getElementById('settings-btn');
        const settingsModal = document.getElementById('settings-modal');
        const closeSettings = document.getElementById('close-settings');

        settingsBtn.addEventListener('click', () => {
            settingsModal.classList.add('show');
        });

        closeSettings.addEventListener('click', () => {
            settingsModal.classList.remove('show');
        });

        settingsModal.addEventListener('click', (e) => {
            if (e.target === settingsModal) {
                settingsModal.classList.remove('show');
            }
        });

        // Theme toggle
        const themeToggle = document.getElementById('theme-toggle');
        themeToggle.addEventListener('change', (e) => {
            this.toggleTheme(e.target.checked);
        });

        // PDF Upload
        const uploadBtn = document.getElementById('upload-btn');
        const pdfUpload = document.getElementById('pdf-upload');
        
        uploadBtn.addEventListener('click', () => {
            pdfUpload.click();
        });

        pdfUpload.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                this.uploadPDF(file);
            }
            // Reset input
            e.target.value = '';
        });
    }

    sendMessage() {
        const chatInput = document.getElementById('chat-input');
        const message = chatInput.value.trim();

        if (!message) return;

        // Hide welcome message
        const welcomeMessage = document.getElementById('welcome-message');
        const messagesContainer = document.getElementById('messages-container');
        
        if (welcomeMessage) {
            welcomeMessage.style.display = 'none';
        }
        if (messagesContainer) {
            messagesContainer.style.display = 'flex';
        }

        // Create or get current chat
        if (!this.currentChatId) {
            this.createNewChat();
        }

        // Add user message
        this.addMessage('user', message);
        chatInput.value = '';
        chatInput.style.height = 'auto';

        // Simulate bot response (in a real app, this would be an API call)
        setTimeout(() => {
            this.addMessage('bot', this.generateBotResponse(message));
        }, 500);

        // Update chat history
        this.updateCurrentChat();
        this.renderChatHistory();
    }

    createNewChat() {
        const chatId = Date.now().toString();
        this.currentChatId = chatId;
        this.chats.unshift({
            id: chatId,
            title: 'New Chat',
            messages: [],
            pinned: false,
            createdAt: new Date().toISOString()
        });
        this.saveChatsToStorage();
    }


    generateBotResponse(userMessage) {
        // Simple response generation (replace with actual API call)
        const responses = [
            `I understand you're asking about "${userMessage}". That's an interesting topic!`,
            `Thanks for your message: "${userMessage}". How can I help you further?`,
            `You mentioned "${userMessage}". Let me think about that...`,
            `Regarding "${userMessage}", here's what I think...`
        ];
        return responses[Math.floor(Math.random() * responses.length)];
    }

    async uploadPDF(file) {
        // Validate file type
        if (file.type !== 'application/pdf') {
            alert('Please upload a PDF file only.');
            return;
        }

        // Validate file size (100MB limit)
        const maxSize = 100 * 1024 * 1024; // 100MB
        if (file.size > maxSize) {
            alert('File size exceeds 100MB limit.');
            return;
        }

        // Hide welcome message
        const welcomeMessage = document.getElementById('welcome-message');
        const messagesContainer = document.getElementById('messages-container');
        
        if (welcomeMessage) {
            welcomeMessage.style.display = 'none';
        }
        if (messagesContainer) {
            messagesContainer.style.display = 'flex';
        }

        // Create or get current chat
        if (!this.currentChatId) {
            this.createNewChat();
        }

        // Show uploading message
        const uploadMessage = `📄 Uploading "${file.name}"...`;
        this.addMessage('user', uploadMessage);

        // Show processing message
        const processingId = this.addMessage('bot', '⏳ Processing PDF with Gemini AI...', true);

        // Disable buttons during upload
        const uploadBtn = document.getElementById('upload-btn');
        const sendBtn = document.getElementById('send-btn');
        uploadBtn.disabled = true;
        sendBtn.disabled = true;

        try {
            // Create FormData
            const formData = new FormData();
            formData.append('pdf', file);

            // Upload to backend
            const response = await fetch(`${CONFIG.BACKEND_API_URL}/api/process-pdf`, {
                method: 'POST',
                body: formData
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
                throw new Error(errorData.error || `Server error: ${response.status}`);
            }

            const result = await response.json();

            // Remove processing message
            this.removeMessage(processingId);

            // Display results
            const resultMessage = `✅ **PDF Processed Successfully!**

**Original Filename:** ${result.originalFilename}

**Tags:** ${result.tags}

**Summary:**
${result.summary}

**Suggested Filename:** ${result.newFilename}`;

            this.addMessage('bot', resultMessage);

            // Update chat title
            const chat = this.chats.find(c => c.id === this.currentChatId);
            if (chat) {
                chat.title = result.originalFilename || 'PDF Upload';
                this.saveChatsToStorage();
                this.renderChatHistory();
            }

        } catch (error) {
            console.error('Error uploading PDF:', error);
            
            // Remove processing message
            this.removeMessage(processingId);
            
            // Show error message
            this.addMessage('bot', `❌ **Error processing PDF:**\n${error.message}\n\nPlease make sure the backend server is running at ${CONFIG.BACKEND_API_URL}`);
        } finally {
            // Re-enable buttons
            uploadBtn.disabled = false;
            sendBtn.disabled = false;
        }
    }

    addMessage(role, content, returnId = false) {
        if (!this.currentChatId) return;

        const chat = this.chats.find(c => c.id === this.currentChatId);
        if (!chat) return;

        const message = {
            role,
            content,
            timestamp: new Date().toISOString()
        };

        chat.messages.push(message);

        // Update chat title from first user message
        if (chat.messages.length === 1 && role === 'user') {
            chat.title = content.substring(0, 30) + (content.length > 30 ? '...' : '');
        }

        const messageId = this.renderMessage(role, content);
        this.saveChatsToStorage();

        if (returnId) {
            return messageId;
        }
    }

    removeMessage(messageId) {
        const messageElement = document.getElementById(messageId);
        if (messageElement) {
            messageElement.remove();
        }
    }

    renderMessage(role, content) {
        const messagesContainer = document.getElementById('messages-container');
        if (!messagesContainer) return null;

        const messageId = `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        const messageDiv = document.createElement('div');
        messageDiv.id = messageId;
        messageDiv.className = `message ${role}`;

        const avatar = document.createElement('div');
        avatar.className = 'message-avatar';
        avatar.textContent = role === 'user' ? 'U' : 'B';

        const messageContent = document.createElement('div');
        messageContent.className = 'message-content';
        
        // Format message content (support markdown-like formatting)
        const formattedContent = this.formatMessage(content);
        messageContent.innerHTML = formattedContent;

        messageDiv.appendChild(avatar);
        messageDiv.appendChild(messageContent);
        messagesContainer.appendChild(messageDiv);

        // Scroll to bottom
        messagesContainer.scrollTop = messagesContainer.scrollHeight;

        return messageId;
    }

    formatMessage(text) {
        // Simple formatting: **bold**, line breaks
        return text
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\n/g, '<br>');
    }

    renderChatHistory() {
        const chatHistoryList = document.getElementById('chat-history-list');
        if (!chatHistoryList) return;

        chatHistoryList.innerHTML = '';

        // Filter chats based on search
        let filteredChats = this.chats;
        if (this.searchQuery) {
            filteredChats = this.chats.filter(chat =>
                chat.title.toLowerCase().includes(this.searchQuery) ||
                chat.messages.some(msg => msg.content.toLowerCase().includes(this.searchQuery))
            );
        }

        // Sort: pinned first, then by date
        filteredChats.sort((a, b) => {
            if (a.pinned && !b.pinned) return -1;
            if (!a.pinned && b.pinned) return 1;
            return new Date(b.createdAt) - new Date(a.createdAt);
        });

        filteredChats.forEach(chat => {
            const chatItem = document.createElement('li');
            chatItem.className = `chat-item ${chat.pinned ? 'pinned' : ''} ${chat.id === this.currentChatId ? 'active' : ''}`;

            const content = document.createElement('div');
            content.className = 'chat-item-content';

            const title = document.createElement('div');
            title.className = 'chat-item-title';
            title.textContent = chat.title;

            const preview = document.createElement('div');
            preview.className = 'chat-item-preview';
            const lastMessage = chat.messages[chat.messages.length - 1];
            preview.textContent = lastMessage ? lastMessage.content.substring(0, 40) + '...' : 'Empty chat';

            content.appendChild(title);
            content.appendChild(preview);

            const actions = document.createElement('div');
            actions.className = 'chat-item-actions';

            const pinBtn = document.createElement('button');
            pinBtn.className = 'pin-btn';
            pinBtn.textContent = chat.pinned ? '📌' : '📍';
            pinBtn.title = chat.pinned ? 'Unpin' : 'Pin';
            pinBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.togglePin(chat.id);
            });

            const deleteBtn = document.createElement('button');
            deleteBtn.className = 'delete-btn';
            deleteBtn.textContent = '🗑️';
            deleteBtn.title = 'Delete';
            deleteBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.deleteChat(chat.id);
            });

            actions.appendChild(pinBtn);
            actions.appendChild(deleteBtn);

            chatItem.appendChild(content);
            chatItem.appendChild(actions);

            chatItem.addEventListener('click', () => {
                this.loadChat(chat.id);
            });

            chatHistoryList.appendChild(chatItem);
        });
    }

    loadChat(chatId) {
        this.currentChatId = chatId;
        const chat = this.chats.find(c => c.id === chatId);
        if (!chat) return;

        // Hide welcome message
        const welcomeMessage = document.getElementById('welcome-message');
        const messagesContainer = document.getElementById('messages-container');
        
        if (welcomeMessage) {
            welcomeMessage.style.display = 'none';
        }
        if (messagesContainer) {
            messagesContainer.style.display = 'flex';
            messagesContainer.innerHTML = '';
        }

        // Render messages
        chat.messages.forEach(msg => {
            this.renderMessage(msg.role, msg.content);
        });

        this.renderChatHistory();
    }

    togglePin(chatId) {
        const chat = this.chats.find(c => c.id === chatId);
        if (chat) {
            chat.pinned = !chat.pinned;
            this.saveChatsToStorage();
            this.renderChatHistory();
        }
    }

    deleteChat(chatId) {
        if (confirm('Are you sure you want to delete this chat?')) {
            this.chats = this.chats.filter(c => c.id !== chatId);
            if (this.currentChatId === chatId) {
                this.currentChatId = null;
                const welcomeMessage = document.getElementById('welcome-message');
                const messagesContainer = document.getElementById('messages-container');
                
                if (welcomeMessage) {
                    welcomeMessage.style.display = 'flex';
                }
                if (messagesContainer) {
                    messagesContainer.style.display = 'none';
                    messagesContainer.innerHTML = '';
                }
            }
            this.saveChatsToStorage();
            this.renderChatHistory();
        }
    }

    updateCurrentChat() {
        if (!this.currentChatId) return;
        const chat = this.chats.find(c => c.id === this.currentChatId);
        if (chat && chat.messages.length > 0) {
            const firstUserMessage = chat.messages.find(m => m.role === 'user');
            if (firstUserMessage) {
                chat.title = firstUserMessage.content.substring(0, 30) + (firstUserMessage.content.length > 30 ? '...' : '');
            }
        }
        this.saveChatsToStorage();
    }

    toggleTheme(isDark) {
        if (isDark) {
            document.documentElement.setAttribute('data-theme', 'dark');
            CONFIG.applyDarkTheme();
            localStorage.setItem('theme', 'dark');
        } else {
            document.documentElement.setAttribute('data-theme', 'light');
            CONFIG.applyLightTheme();
            localStorage.setItem('theme', 'light');
        }
    }

    loadTheme() {
        const savedTheme = localStorage.getItem('theme') || 'light';
        const themeToggle = document.getElementById('theme-toggle');
        if (themeToggle) {
            themeToggle.checked = savedTheme === 'dark';
            this.toggleTheme(savedTheme === 'dark');
        }
    }

    saveChatsToStorage() {
        try {
            localStorage.setItem('chats', JSON.stringify(this.chats));
        } catch (error) {
            console.error('Error saving chats to storage:', error);
        }
    }

    loadChatsFromStorage() {
        try {
            const stored = localStorage.getItem('chats');
            return stored ? JSON.parse(stored) : [];
        } catch (error) {
            console.error('Error loading chats from storage:', error);
            return [];
        }
    }
}

function startChatApp() {
    const launch = () => {
        const start = () => new ChatApp();
        if (typeof window !== 'undefined' && window.CONFIG_READY && typeof window.CONFIG_READY.then === 'function') {
            window.CONFIG_READY.then(start);
        } else {
            start();
        }
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', launch);
    } else {
        launch();
    }
}

startChatApp();

