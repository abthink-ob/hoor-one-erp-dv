/**
 * HOOR ONE ERP - Main Application Controller
 * Central application management and coordination
 */

window.HoorERP = {
    // Application state
    state: {
        theme: 'light',
        zoom: 100,
        notifications: [],
        modules: new Map(),
        activeWindows: new Map()
    },

    // Configuration
    config: {
        appName: 'HOOR ONE ERP',
        version: '1.0.0',
        autoSave: true,
        autoSaveInterval: 30000 // 30 seconds
    },

    // Initialize the application
    init() {
        console.log('Initializing HOOR ONE ERP v1.0.0');
        
        this.initializeTheme();
        this.initializeClock();
        this.initializeEventListeners();
        this.initializeKeyboardShortcuts();
        this.initializeModules();
        this.loadUserPreferences();
        
        console.log('Application initialized successfully');
    },

    // Initialize theme system
    initializeTheme() {
        const savedTheme = localStorage.getItem('hoor-erp-theme') || 'light';
        this.setTheme(savedTheme);
        
        setTimeout(() => {
            this.updateThemeToggleIcon();
        }, 100);
    },

    // Initialize clock
    initializeClock() {
        this.updateClock();
        setInterval(() => this.updateClock(), 1000);
    },

    // Update clock display
    updateClock() {
        const clockElement = document.getElementById('clock');
        if (clockElement) {
            const now = new Date();
            const timeString = now.toLocaleTimeString('en-US', {
                hour: '2-digit',
                minute: '2-digit',
                hour12: true
            });
            clockElement.textContent = timeString;
        }
    },

    // Initialize event listeners
    initializeEventListeners() {
        // Theme toggle
        document.addEventListener('click', (e) => {
            if (e.target.closest('#themeToggle')) {
                this.toggleTheme();
            }
        });

        // Global search
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.key === 'k') {
                e.preventDefault();
                this.performGlobalSearch();
            }
        });

        // Close modals on escape
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeActiveModal();
            }
        });

        // Click outside to close start menu
        document.addEventListener('click', (e) => {
            if (!e.target.closest('#startMenu') && !e.target.closest('#startButton')) {
                this.hideStartMenu();
            }
        });
    },

    // Initialize keyboard shortcuts
    initializeKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Ctrl + Shift + T: Toggle theme
            if (e.ctrlKey && e.shiftKey && e.key === 'T') {
                e.preventDefault();
                this.toggleTheme();
            }
            
            // Ctrl + ,: Open settings
            if (e.ctrlKey && e.key === ',') {
                e.preventDefault();
                this.showSettings();
            }
            
            // Alt + Tab: Switch windows
            if (e.altKey && e.key === 'Tab') {
                e.preventDefault();
                this.switchWindows();
            }
        });
    },

    // Initialize modules
    initializeModules() {
        const modules = [
            'inventory', 'marketplace', 'sales', 'purchase', 'crm', 
            'finance', 'hr', 'ai', 'dashboard', 
            'analytics', 'reports', 'settings'
        ];

        modules.forEach(moduleName => {
            if (window[`${moduleName}Module`]) {
                this.state.modules.set(moduleName, window[`${moduleName}Module`]);
                console.log(`Module loaded: ${moduleName}`);
            }
        });
    },

    // Load user preferences
    loadUserPreferences() {
        const preferences = localStorage.getItem('hoor-erp-preferences');
        if (preferences) {
            try {
                const prefs = JSON.parse(preferences);
                this.state.theme = prefs.theme || 'light';
                this.state.zoom = prefs.zoom || 100;
                this.setTheme(preferences.theme);
            } catch (error) {
                console.error('Error loading preferences:', error);
            }
        }
    },

    // Save user preferences
    saveUserPreferences() {
        const preferences = {
            theme: this.state.theme,
            zoom: this.state.zoom
        };
        
        localStorage.setItem('hoor-erp-preferences', JSON.stringify(preferences));
    },

    // Open application/module
    openApp(appName) {
        console.log(`Opening ${appName}...`);
        
        // Check if module exists
        const module = this.state.modules.get(appName);
        if (!module) {
            this.showNotification(`${appName} module not found`, 'error');
            return;
        }

        // Check if window already exists
        const existingWindow = document.getElementById(`${appName}-window`);
        if (existingWindow) {
            if (window.WindowManager && WindowManager.focusWindow) {
                WindowManager.focusWindow(`${appName}-window`);
            }
            return;
        }

        // Create new window
        if (window.WindowManager && WindowManager.createWindow) {
            const newWindow = WindowManager.createWindow({
                id: `${appName}-window`,
                title: module.title || appName,
                icon: module.icon || 'fas fa-cube',
                width: module.defaultWidth || 800,
                height: module.defaultHeight || 600,
                content: module.render ? module.render() : `<div class="module-content"><h2>${appName}</h2><p>Module content goes here</p></div>`
            });

            // Initialize module if it has an init method
            if (module.init) {
                if (module.init.constructor.name === 'AsyncFunction') {
                    module.init(newWindow).catch(error => {
                        console.error(`Error initializing ${appName} module:`, error);
                        this.showNotification(`Error loading ${appName}`, 'error');
                    });
                } else {
                    module.init(newWindow);
                }
            }

            // Store reference
            this.state.activeWindows.set(appName, newWindow);
        }

        this.showNotification(`${module.title || appName} opened`, 'info');
    },

    // Close application
    closeApp(appName) {
        if (window.WindowManager && WindowManager.closeWindow) {
            WindowManager.closeWindow(`${appName}-window`);
            this.state.activeWindows.delete(appName);
        }
    },

    // Show notification
    showNotification(message, type = 'info', timeout = 5000) {
        const notification = {
            id: Date.now(),
            message,
            type,
            timestamp: new Date()
        };

        this.state.notifications.push(notification);
        this.renderNotification(notification);

        if (timeout > 0) {
            setTimeout(() => {
                this.closeNotification(notification.id);
            }, timeout);
        }
    },

    // Get notification icon based on type
    getNotificationIcon(type) {
        const icons = {
            success: 'check-circle',
            error: 'exclamation-circle',
            warning: 'exclamation-triangle',
            info: 'info-circle'
        };
        return icons[type] || 'info-circle';
    },

    // Close notification
    closeNotification(id) {
        const notificationElement = document.getElementById(`notification-${id}`);
        if (notificationElement) {
            notificationElement.remove();
        }
        
        this.state.notifications = this.state.notifications.filter(n => n.id !== id);
    },

    // Set theme
    setTheme(theme) {
        // Remove all theme classes
        document.body.classList.remove('dark-theme', 'light-theme');
        
        // Add new theme class
        document.body.classList.add(`${theme}-theme`);
        
        this.state.theme = theme;
        this.updateThemeToggleIcon();
        localStorage.setItem('hoor-erp-theme', theme);
        this.saveUserPreferences();
    },

    // Toggle theme
    toggleTheme() {
        const newTheme = this.state.theme === 'light' ? 'dark' : 'light';
        this.setTheme(newTheme);
        this.showNotification(`Switched to ${newTheme} theme`, 'info');
    },
    
    // Update theme toggle button icon
    updateThemeToggleIcon() {
        const themeToggle = document.getElementById('themeToggle');
        if (themeToggle) {
            const icon = themeToggle.querySelector('i');
            if (icon) {
                if (this.state.theme === 'dark') {
                    icon.className = 'fas fa-sun';
                } else {
                    icon.className = 'fas fa-moon';
                }
            }
        }
    },

    // Set zoom level
    setZoom(zoom) {
        this.state.zoom = zoom;
        document.body.classList.add(`zoom-${zoom}`);
        this.saveUserPreferences();
    },

    // Perform global search
    performGlobalSearch() {
        const query = prompt('Search HOOR ONE ERP:');
        if (query) {
            console.log(`Searching for: ${query}`);
            // TODO: Implement actual search functionality
            setTimeout(() => {
                this.showNotification(`Found 0 results for "${query}"`, 'info');
            }, 1000);
        }
    },

    // Start voice search
    startVoiceSearch() {
        if ('webkitSpeechRecognition' in window) {
            const recognition = new webkitSpeechRecognition();
            recognition.continuous = false;
            recognition.interimResults = false;
            recognition.lang = 'en-US';

            recognition.onstart = () => {
                this.showNotification('Listening...', 'info');
            };

            recognition.onresult = (event) => {
                const transcript = event.results[0][0].transcript;
                this.performGlobalSearch(transcript);
            };

            recognition.onerror = (event) => {
                this.showNotification('Voice recognition error', 'error');
            };

            recognition.start();
        } else {
            this.showNotification('Voice search not supported', 'warning');
        }
    },

    // Toggle start menu
    toggleStartMenu() {
        const startMenu = document.getElementById('startMenu');
        if (startMenu.classList.contains('show')) {
            this.hideStartMenu();
        } else {
            this.showStartMenu();
        }
    },

    // Show start menu
    showStartMenu() {
        const startMenu = document.getElementById('startMenu');
        startMenu.classList.add('show');
    },

    // Hide start menu
    hideStartMenu() {
        const startMenu = document.getElementById('startMenu');
        startMenu.classList.remove('show');
    },

    // Switch between windows
    switchWindows() {
        if (window.WindowManager && WindowManager.switchWindows) {
            WindowManager.switchWindows();
        } else {
            console.log('Switching windows...');
        }
    },

    // Toggle fullscreen
    toggleFullscreen() {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen();
        } else {
            document.exitFullscreen();
        }
    },

    // Close active modal
    closeActiveModal() {
        const modal = document.querySelector('.modal-overlay.show');
        if (modal) {
            modal.classList.remove('show');
        }
    },

    // Show settings window
    showSettings() {
        this.openApp('settings');
    },

    // Show app grid
    showAppGrid() {
        console.log('App grid not implemented yet');
        this.showNotification('App grid coming soon!', 'info');
    },

    // Render notification
    renderNotification(notification) {
        const container = document.querySelector('.notification-container') || this.createNotificationContainer();
        
        const notificationElement = document.createElement('div');
        notificationElement.id = `notification-${notification.id}`;
        notificationElement.className = `notification notification-${notification.type}`;
        notificationElement.innerHTML = `
            <i class="fas fa-${this.getNotificationIcon(notification.type)}"></i>
            <span>${notification.message}</span>
            <button class="notification-close" onclick="HoorERP.closeNotification(${notification.id})">
                <i class="fas fa-times"></i>
            </button>
        `;
        
        container.appendChild(notificationElement);
        setTimeout(() => notificationElement.classList.add('show'), 10);
    },

    // Create notification container if it doesn't exist
    createNotificationContainer() {
        const container = document.createElement('div');
        container.className = 'notification-container';
        document.body.appendChild(container);
        return container;
    }
};

// Global functions for HTML onclick handlers
window.openApp = (app) => HoorERP.openApp(app);
window.toggleStartMenu = () => HoorERP.toggleStartMenu();
window.toggleTheme = () => HoorERP.toggleTheme();
window.toggleSettings = () => HoorERP.showSettings();
window.toggleFullscreen = () => HoorERP.toggleFullscreen();
window.closeModal = () => HoorERP.closeActiveModal();
window.performSearch = () => HoorERP.performGlobalSearch();
window.startVoiceSearch = () => HoorERP.startVoiceSearch();
window.showAppGrid = () => HoorERP.showAppGrid();
window.toggleNotifications = () => console.log('Notifications panel not implemented yet');
