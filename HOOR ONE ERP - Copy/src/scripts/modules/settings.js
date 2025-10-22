/**
 * HOOR ONE ERP - Settings Module
 * Comprehensive system settings and configuration management
 */

window.settingsModule = {
    title: 'Settings',
    icon: 'fas fa-cog',
    defaultWidth: 1000,
    defaultHeight: 700,
    
    // Module data
    data: {
        settings: {
            // General settings
            appName: 'HOOR ONE ERP',
            version: '1.0.0',
            autoSave: true,
            zoom: 100,
            maxWindows: 10,
            
            // Appearance settings
            theme: 'light',
            autoTheme: false,
            iconSize: 'medium',
            showLabels: true,
            autoArrange: true,
            desktopLayout: 'compact', // compact, classic, grid, dashboard
            
            // Notification settings
            enableNotifications: true,
            notificationSound: true,
            notificationDuration: 3,
            successNotifications: true,
            errorNotifications: true,
            warningNotifications: true,
            
            // Security settings
            sessionTimeout: 30,
            autoLogout: true,
            encryptData: true,
            clearCache: true,
            
            // Advanced settings
            hardwareAcceleration: true,
            cacheSize: 100,
            debugMode: false,
            showLogs: false
        },
        categories: [
            { id: 'general', name: 'General', icon: 'fas fa-cog' },
            { id: 'appearance', name: 'Appearance', icon: 'fas fa-palette' },
            { id: 'notifications', name: 'Notifications', icon: 'fas fa-bell' },
            { id: 'security', name: 'Security', icon: 'fas fa-shield-alt' },
            { id: 'advanced', name: 'Advanced', icon: 'fas fa-sliders-h' },
            { id: 'modules', name: 'Modules', icon: 'fas fa-puzzle-piece' },
            { id: 'integrations', name: 'Integrations', icon: 'fas fa-plug' }
        ],
        modules: [
            { id: 'inventory', name: 'Inventory Management', enabled: true, configurable: true },
            { id: 'sales', name: 'Sales Management', enabled: true, configurable: true },
            { id: 'purchase', name: 'Purchase Management', enabled: true, configurable: true },
            { id: 'crm', name: 'Customer Relations', enabled: true, configurable: true },
            { id: 'finance', name: 'Finance & Accounting', enabled: true, configurable: true },
            { id: 'hr', name: 'Human Resources', enabled: true, configurable: true },
            { id: 'ai', name: 'AI Assistant', enabled: true, configurable: true },
            { id: 'analytics', name: 'Analytics', enabled: true, configurable: true },
            { id: 'reports', name: 'Reports', enabled: true, configurable: true }
        ]
    },
    
    // Module state
    state: {
        currentCategory: 'general',
        hasUnsavedChanges: false,
        isInitialized: false
    },
    
    // Initialize module
    init(window) {
        console.log('Initializing Settings Module');
        this.window = window;
        this.loadSettings();
        this.bindEvents();
        this.updateModuleStatus();
    },
    
    // Load settings from storage
    loadSettings() {
        const savedSettings = localStorage.getItem('hoor-erp-settings');
        if (savedSettings) {
            try {
                this.data.settings = { ...this.data.settings, ...JSON.parse(savedSettings) };
            } catch (error) {
                console.error('Error loading settings:', error);
            }
        }
        this.state.isInitialized = true;
    },
    
    // Save settings to storage
    saveSettings() {
        localStorage.setItem('hoor-erp-settings', JSON.stringify(this.data.settings));
        this.state.hasUnsavedChanges = false;
        this.updateModuleStatus();
    },
    
    // Bind module events
    bindEvents() {
        const content = this.window.element.querySelector('.window-content');
        
        // Category navigation
        content.addEventListener('click', (e) => {
            if (e.target.classList.contains('settings-nav-item')) {
                this.switchCategory(e.target.dataset.category);
            }
        });
        
        // Setting changes
        content.addEventListener('change', (e) => {
            this.handleSettingChange(e.target);
        });
        
        // Save button
        content.addEventListener('click', (e) => {
            if (e.target.classList.contains('save-settings-btn')) {
                this.saveAllSettings();
            }
            if (e.target.classList.contains('reset-settings-btn')) {
                this.resetAllSettings();
            }
            if (e.target.classList.contains('export-settings-btn')) {
                this.exportSettings();
            }
            if (e.target.classList.contains('import-settings-btn')) {
                this.importSettings();
            }
        });
    },
    
    // Render module content
    render() {
        return `
            <div class="settings-module">
                <div class="window-toolbar">
                    <div class="window-toolbar-section">
                        <button class="toolbar-btn save-settings-btn">
                            <i class="fas fa-save"></i>
                            Save Settings
                        </button>
                        <button class="toolbar-btn reset-settings-btn">
                            <i class="fas fa-undo"></i>
                            Reset
                        </button>
                        <button class="toolbar-btn export-settings-btn">
                            <i class="fas fa-download"></i>
                            Export
                        </button>
                        <button class="toolbar-btn import-settings-btn">
                            <i class="fas fa-upload"></i>
                            Import
                        </button>
                    </div>
                    <div class="window-toolbar-separator"></div>
                    <div class="window-toolbar-section">
                        <div class="settings-status">
                            <i class="fas fa-circle ${this.state.hasUnsavedChanges ? 'text-warning' : 'text-success'}"></i>
                            <span>${this.state.hasUnsavedChanges ? 'Unsaved Changes' : 'All Changes Saved'}</span>
                        </div>
                    </div>
                </div>
                
                <div class="settings-container">
                    <div class="settings-sidebar">
                        <div class="settings-nav">
                            ${this.data.categories.map(category => `
                                <div class="settings-nav-item ${this.state.currentCategory === category.id ? 'active' : ''}" 
                                     data-category="${category.id}">
                                    <i class="${category.icon}"></i>
                                    ${category.name}
                                </div>
                            `).join('')}
                        </div>
                    </div>
                    
                    <div class="settings-content">
                        ${this.renderCurrentCategory()}
                    </div>
                </div>
                
                <div class="window-status-bar">
                    <div class="status-section">
                        <div class="status-item">
                            <div class="status-indicator"></div>
                            <span>Settings System Connected</span>
                        </div>
                        <div class="status-item">
                            <span>Last saved: ${new Date().toLocaleTimeString()}</span>
                        </div>
                    </div>
                    <div class="status-section">
                        <span>${this.data.categories.length} categories • ${this.data.modules.length} modules</span>
                    </div>
                </div>
            </div>
        `;
    },
    
    // Render current category
    renderCurrentCategory() {
        switch (this.state.currentCategory) {
            case 'general':
                return this.renderGeneralSettings();
            case 'appearance':
                return this.renderAppearanceSettings();
            case 'notifications':
                return this.renderNotificationSettings();
            case 'security':
                return this.renderSecuritySettings();
            case 'advanced':
                return this.renderAdvancedSettings();
            case 'modules':
                return this.renderModuleSettings();
            case 'integrations':
                return this.renderIntegrationSettings();
            default:
                return this.renderGeneralSettings();
        }
    },
    
    // Render general settings
    renderGeneralSettings() {
        return `
            <div class="settings-section active">
                <h2>General Settings</h2>
                
                <div class="settings-group">
                    <h3>Application</h3>
                    <div class="setting-item">
                        <label>Application Name</label>
                        <input type="text" class="form-input" value="${this.data.settings.appName}" 
                               data-setting="appName">
                    </div>
                    <div class="setting-item">
                        <label>Version</label>
                        <input type="text" class="form-input" value="${this.data.settings.version}" readonly>
                    </div>
                    <div class="setting-item">
                        <label>Auto-save</label>
                        <label class="switch">
                            <input type="checkbox" ${this.data.settings.autoSave ? 'checked' : ''} 
                                   data-setting="autoSave">
                            <span class="slider"></span>
                        </label>
                    </div>
                </div>
                
                <div class="settings-group">
                    <h3>User Interface</h3>
                    <div class="setting-item">
                        <label>Zoom Level</label>
                        <input type="range" class="form-range" min="75" max="150" 
                               value="${this.data.settings.zoom}" data-setting="zoom">
                        <span class="range-value">${this.data.settings.zoom}%</span>
                    </div>
                    <div class="setting-item">
                        <label>Maximum Windows</label>
                        <input type="number" class="form-input" value="${this.data.settings.maxWindows}" 
                               min="1" max="20" data-setting="maxWindows">
                    </div>
                </div>
            </div>
        `;
    },
    
    // Render appearance settings
    renderAppearanceSettings() {
        return `
            <div class="settings-section active">
                <h2>Appearance Settings</h2>
                
                <div class="settings-group">
                    <h3>Theme</h3>
                    <div class="setting-item">
                        <label>Theme</label>
                        <select class="form-select" data-setting="theme">
                            <option value="light" ${this.data.settings.theme === 'light' ? 'selected' : ''}>Light</option>
                            <option value="dark" ${this.data.settings.theme === 'dark' ? 'selected' : ''}>Dark</option>
                        </select>
                    </div>
                    <div class="setting-item">
                        <label>Auto-detect system theme</label>
                        <label class="switch">
                            <input type="checkbox" ${this.data.settings.autoTheme ? 'checked' : ''} 
                                   data-setting="autoTheme">
                            <span class="slider"></span>
                        </label>
                    </div>
                </div>
                
                <div class="settings-group">
                    <h3>Desktop Layout</h3>
                    <div class="layout-selector">
                        ${this.renderLayoutPreview('compact', 'Compact Layout', 'Header bar with search + compact icon grid')}
                        ${this.renderLayoutPreview('classic', 'Classic Layout', 'Traditional desktop with large icons on left side')}
                        ${this.renderLayoutPreview('grid', 'Grid Layout', 'Full-screen grid with centered logo and search')}
                        ${this.renderLayoutPreview('dashboard', 'Dashboard Layout', 'Dashboard-style with quick access panels')}
                        ${this.renderLayoutPreview('minimal', 'Minimal Layout', 'Clean, centered design with glassmorphism effects')}
                        ${this.renderLayoutPreview('productivity', 'Productivity Layout', 'Multi-panel layout optimized for multitasking')}
                        ${this.renderLayoutPreview('modern', 'Modern Layout', 'Sleek design with gradients and advanced effects')}
                        ${this.renderLayoutPreview('workspace', 'Workspace Layout', 'Multi-workspace environment for organization')}
                    </div>
                </div>
                
                <div class="settings-group">
                    <h3>Desktop Options</h3>
                    <div class="setting-item">
                        <label>Icon Size</label>
                        <select class="form-select" data-setting="iconSize">
                            <option value="small" ${this.data.settings.iconSize === 'small' ? 'selected' : ''}>Small (40px)</option>
                            <option value="medium" ${this.data.settings.iconSize === 'medium' ? 'selected' : ''}>Medium (52px)</option>
                            <option value="large" ${this.data.settings.iconSize === 'large' ? 'selected' : ''}>Large (64px)</option>
                        </select>
                    </div>
                    <div class="setting-item">
                        <label>Show Icon Labels</label>
                        <label class="switch">
                            <input type="checkbox" ${this.data.settings.showLabels ? 'checked' : ''} 
                                   data-setting="showLabels">
                            <span class="slider"></span>
                        </label>
                    </div>
                    <div class="setting-item">
                        <label>Auto Arrange Icons</label>
                        <label class="switch">
                            <input type="checkbox" ${this.data.settings.autoArrange ? 'checked' : ''} 
                                   data-setting="autoArrange">
                            <span class="slider"></span>
                        </label>
                    </div>
                </div>
            </div>
        `;
    },
    
    // Render layout preview card
    renderLayoutPreview(layoutId, title, description) {
        const isActive = this.data.settings.desktopLayout === layoutId;
        return `
            <div class="layout-card ${isActive ? 'active' : ''}" data-layout="${layoutId}" onclick="window.settingsModule.selectLayout('${layoutId}')">
                <div class="layout-preview">
                    ${this.getLayoutPreviewSVG(layoutId)}
                </div>
                <div class="layout-info">
                    <h4>${title}</h4>
                    <p>${description}</p>
                </div>
                <div class="layout-check">
                    <i class="fas fa-check-circle"></i>
                </div>
            </div>
        `;
    },
    
    // Get layout preview SVG
    getLayoutPreviewSVG(layoutId) {
        const svgs = {
            compact: `
                <svg viewBox="0 0 200 120" xmlns="http://www.w3.org/2000/svg">
                    <rect x="5" y="5" width="190" height="20" rx="3" fill="#3B3472" opacity="0.2"/>
                    <rect x="10" y="9" width="30" height="12" rx="2" fill="#3B3472"/>
                    <rect x="50" y="9" width="80" height="12" rx="2" fill="#e0e0e0"/>
                    <circle cx="15" cy="40" r="8" fill="#3B3472"/>
                    <circle cx="40" cy="40" r="8" fill="#F47A20"/>
                    <circle cx="65" cy="40" r="8" fill="#009BFF"/>
                    <circle cx="90" cy="40" r="8" fill="#3B3472"/>
                    <circle cx="15" cy="65" r="8" fill="#28a745"/>
                    <circle cx="40" cy="65" r="8" fill="#17a2b8"/>
                    <circle cx="65" cy="65" r="8" fill="#6610f2"/>
                    <circle cx="90" cy="65" r="8" fill="#007bff"/>
                    <text x="100" y="115" font-size="8" fill="#666">Compact & Efficient</text>
                </svg>
            `,
            classic: `
                <svg viewBox="0 0 200 120" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="20" cy="20" r="10" fill="#3B3472"/>
                    <circle cx="20" cy="45" r="10" fill="#F47A20"/>
                    <circle cx="20" cy="70" r="10" fill="#009BFF"/>
                    <circle cx="20" cy="95" r="10" fill="#28a745"/>
                    <rect x="80" y="40" width="70" height="40" rx="4" fill="#3B3472" opacity="0.1"/>
                    <text x="115" y="63" font-size="10" fill="#3B3472" text-anchor="middle">HOOR ONE</text>
                    <text x="100" y="115" font-size="8" fill="#666">Traditional Desktop</text>
                </svg>
            `,
            grid: `
                <svg viewBox="0 0 200 120" xmlns="http://www.w3.org/2000/svg">
                    <text x="100" y="20" font-size="12" fill="#3B3472" text-anchor="middle" font-weight="bold">HOOR ONE</text>
                    <rect x="60" y="28" width="80" height="12" rx="2" fill="#e0e0e0"/>
                    <circle cx="50" cy="60" r="8" fill="#3B3472"/>
                    <circle cx="75" cy="60" r="8" fill="#F47A20"/>
                    <circle cx="100" cy="60" r="8" fill="#009BFF"/>
                    <circle cx="125" cy="60" r="8" fill="#28a745"/>
                    <circle cx="150" cy="60" r="8" fill="#17a2b8"/>
                    <circle cx="50" cy="85" r="8" fill="#6610f2"/>
                    <circle cx="75" cy="85" r="8" fill="#007bff"/>
                    <circle cx="100" cy="85" r="8" fill="#28a745"/>
                    <circle cx="125" cy="85" r="8" fill="#ffc107"/>
                    <circle cx="150" cy="85" r="8" fill="#6c757d"/>
                    <text x="100" y="115" font-size="8" fill="#666">Centered Grid Layout</text>
                </svg>
            `,
            dashboard: `
                <svg viewBox="0 0 200 120" xmlns="http://www.w3.org/2000/svg">
                    <rect x="5" y="5" width="60" height="30" rx="3" fill="#3B3472" opacity="0.2"/>
                    <rect x="70" y="5" width="60" height="30" rx="3" fill="#F47A20" opacity="0.2"/>
                    <rect x="135" y="5" width="60" height="30" rx="3" fill="#009BFF" opacity="0.2"/>
                    <rect x="5" y="40" width="90" height="70" rx="3" fill="#28a745" opacity="0.1"/>
                    <rect x="100" y="40" width="95" height="35" rx="3" fill="#17a2b8" opacity="0.1"/>
                    <rect x="100" y="80" width="95" height="30" rx="3" fill="#6610f2" opacity="0.1"/>
                    <text x="100" y="115" font-size="8" fill="#666">Panel Dashboard</text>
                </svg>
            `,
            minimal: `
                <svg viewBox="0 0 200 120" xmlns="http://www.w3.org/2000/svg">
                    <rect x="50" y="10" width="100" height="15" rx="7" fill="#ffffff" opacity="0.8"/>
                    <circle cx="75" cy="55" r="12" fill="#3B3472" opacity="0.8"/>
                    <circle cx="100" cy="55" r="12" fill="#F47A20" opacity="0.8"/>
                    <circle cx="125" cy="55" r="12" fill="#009BFF" opacity="0.8"/>
                    <circle cx="75" cy="85" r="12" fill="#28a745" opacity="0.8"/>
                    <circle cx="100" cy="85" r="12" fill="#17a2b8" opacity="0.8"/>
                    <circle cx="125" cy="85" r="12" fill="#6610f2" opacity="0.8"/>
                    <text x="100" y="115" font-size="8" fill="#666">Minimal & Clean</text>
                </svg>
            `,
            productivity: `
                <svg viewBox="0 0 200 120" xmlns="http://www.w3.org/2000/svg">
                    <rect x="5" y="5" width="40" height="110" rx="3" fill="#3B3472" opacity="0.1"/>
                    <rect x="50" y="5" width="100" height="110" rx="3" fill="#ffffff" opacity="0.9"/>
                    <rect x="155" y="5" width="40" height="110" rx="3" fill="#F47A20" opacity="0.1"/>
                    <circle cx="25" cy="30" r="6" fill="#3B3472"/>
                    <circle cx="25" cy="50" r="6" fill="#F47A20"/>
                    <circle cx="25" cy="70" r="6" fill="#009BFF"/>
                    <circle cx="75" cy="40" r="8" fill="#28a745"/>
                    <circle cx="100" cy="40" r="8" fill="#17a2b8"/>
                    <circle cx="125" cy="40" r="8" fill="#6610f2"/>
                    <circle cx="75" cy="70" r="8" fill="#007bff"/>
                    <circle cx="100" cy="70" r="8" fill="#ffc107"/>
                    <circle cx="125" cy="70" r="8" fill="#6c757d"/>
                    <text x="100" y="115" font-size="8" fill="#666">Multi-Panel Productivity</text>
                </svg>
            `,
            modern: `
                <svg viewBox="0 0 200 120" xmlns="http://www.w3.org/2000/svg">
                    <defs>
                        <radialGradient id="bg" cx="50%" cy="50%" r="50%">
                            <stop offset="0%" style="stop-color:#3B3472;stop-opacity:0.1"/>
                            <stop offset="100%" style="stop-color:#F47A20;stop-opacity:0.1"/>
                        </radialGradient>
                    </defs>
                    <rect width="200" height="120" fill="url(#bg)"/>
                    <rect x="40" y="15" width="120" height="15" rx="7" fill="#ffffff" opacity="0.9"/>
                    <circle cx="60" cy="65" r="10" fill="url(#bg)"/>
                    <circle cx="85" cy="65" r="10" fill="#F47A20"/>
                    <circle cx="110" cy="65" r="10" fill="#009BFF"/>
                    <circle cx="135" cy="65" r="10" fill="#28a745"/>
                    <circle cx="60" cy="95" r="10" fill="#17a2b8"/>
                    <circle cx="85" cy="95" r="10" fill="#6610f2"/>
                    <circle cx="110" cy="95" r="10" fill="#007bff"/>
                    <circle cx="135" cy="95" r="10" fill="#ffc107"/>
                    <text x="100" y="115" font-size="8" fill="#666">Modern Glass Design</text>
                </svg>
            `,
            workspace: `
                <svg viewBox="0 0 200 120" xmlns="http://www.w3.org/2000/svg">
                    <rect x="5" y="5" width="60" height="50" rx="3" fill="#3B3472" opacity="0.1"/>
                    <rect x="70" y="5" width="60" height="50" rx="3" fill="#F47A20" opacity="0.1"/>
                    <rect x="135" y="5" width="60" height="50" rx="3" fill="#009BFF" opacity="0.1"/>
                    <rect x="5" y="60" width="60" height="55" rx="3" fill="#28a745" opacity="0.1"/>
                    <rect x="70" y="60" width="60" height="55" rx="3" fill="#17a2b8" opacity="0.1"/>
                    <rect x="135" y="60" width="60" height="55" rx="3" fill="#6610f2" opacity="0.1"/>
                    <circle cx="35" cy="30" r="6" fill="#3B3472"/>
                    <circle cx="100" cy="30" r="6" fill="#F47A20"/>
                    <circle cx="165" cy="30" r="6" fill="#009BFF"/>
                    <circle cx="35" cy="85" r="6" fill="#28a745"/>
                    <circle cx="100" cy="85" r="6" fill="#17a2b8"/>
                    <circle cx="165" cy="85" r="6" fill="#6610f2"/>
                    <text x="100" y="115" font-size="8" fill="#666">Multi-Workspace Grid</text>
                </svg>
            `
        };
        return svgs[layoutId] || svgs.compact;
    },
    
    // Render notification settings
    renderNotificationSettings() {
        return `
            <div class="settings-section active">
                <h2>Notification Settings</h2>
                
                <div class="settings-group">
                    <h3>General Notifications</h3>
                    <div class="setting-item">
                        <label>Enable Notifications</label>
                        <label class="switch">
                            <input type="checkbox" ${this.data.settings.enableNotifications ? 'checked' : ''} 
                                   data-setting="enableNotifications">
                            <span class="slider"></span>
                        </label>
                    </div>
                    <div class="setting-item">
                        <label>Notification Sound</label>
                        <label class="switch">
                            <input type="checkbox" ${this.data.settings.notificationSound ? 'checked' : ''} 
                                   data-setting="notificationSound">
                            <span class="slider"></span>
                        </label>
                    </div>
                    <div class="setting-item">
                        <label>Notification Duration (seconds)</label>
                        <input type="number" class="form-input" value="${this.data.settings.notificationDuration}" 
                               min="1" max="10" data-setting="notificationDuration">
                    </div>
                </div>
                
                <div class="settings-group">
                    <h3>Notification Types</h3>
                    <div class="setting-item">
                        <label>Success Notifications</label>
                        <label class="switch">
                            <input type="checkbox" ${this.data.settings.successNotifications ? 'checked' : ''} 
                                   data-setting="successNotifications">
                            <span class="slider"></span>
                        </label>
                    </div>
                    <div class="setting-item">
                        <label>Error Notifications</label>
                        <label class="switch">
                            <input type="checkbox" ${this.data.settings.errorNotifications ? 'checked' : ''} 
                                   data-setting="errorNotifications">
                            <span class="slider"></span>
                        </label>
                    </div>
                    <div class="setting-item">
                        <label>Warning Notifications</label>
                        <label class="switch">
                            <input type="checkbox" ${this.data.settings.warningNotifications ? 'checked' : ''} 
                                   data-setting="warningNotifications">
                            <span class="slider"></span>
                        </label>
                    </div>
                </div>
            </div>
        `;
    },
    
    // Render security settings
    renderSecuritySettings() {
        return `
            <div class="settings-section active">
                <h2>Security Settings</h2>
                
                <div class="settings-group">
                    <h3>Session Management</h3>
                    <div class="setting-item">
                        <label>Session Timeout (minutes)</label>
                        <input type="number" class="form-input" value="${this.data.settings.sessionTimeout}" 
                               min="5" max="480" data-setting="sessionTimeout">
                    </div>
                    <div class="setting-item">
                        <label>Auto-logout on idle</label>
                        <label class="switch">
                            <input type="checkbox" ${this.data.settings.autoLogout ? 'checked' : ''} 
                                   data-setting="autoLogout">
                            <span class="slider"></span>
                        </label>
                    </div>
                </div>
                
                <div class="settings-group">
                    <h3>Data Protection</h3>
                    <div class="setting-item">
                        <label>Encrypt local data</label>
                        <label class="switch">
                            <input type="checkbox" ${this.data.settings.encryptData ? 'checked' : ''} 
                                   data-setting="encryptData">
                            <span class="slider"></span>
                        </label>
                    </div>
                    <div class="setting-item">
                        <label>Clear cache on logout</label>
                        <label class="switch">
                            <input type="checkbox" ${this.data.settings.clearCache ? 'checked' : ''} 
                                   data-setting="clearCache">
                            <span class="slider"></span>
                        </label>
                    </div>
                </div>
            </div>
        `;
    },
    
    // Render advanced settings
    renderAdvancedSettings() {
        return `
            <div class="settings-section active">
                <h2>Advanced Settings</h2>
                
                <div class="settings-group">
                    <h3>Performance</h3>
                    <div class="setting-item">
                        <label>Enable Hardware Acceleration</label>
                        <label class="switch">
                            <input type="checkbox" ${this.data.settings.hardwareAcceleration ? 'checked' : ''} 
                                   data-setting="hardwareAcceleration">
                            <span class="slider"></span>
                        </label>
                    </div>
                    <div class="setting-item">
                        <label>Cache Size (MB)</label>
                        <input type="number" class="form-input" value="${this.data.settings.cacheSize}" 
                               min="10" max="1000" data-setting="cacheSize">
                    </div>
                </div>
                
                <div class="settings-group">
                    <h3>Developer Options</h3>
                    <div class="setting-item">
                        <label>Enable Debug Mode</label>
                        <label class="switch">
                            <input type="checkbox" ${this.data.settings.debugMode ? 'checked' : ''} 
                                   data-setting="debugMode">
                            <span class="slider"></span>
                        </label>
                    </div>
                    <div class="setting-item">
                        <label>Show Console Logs</label>
                        <label class="switch">
                            <input type="checkbox" ${this.data.settings.showLogs ? 'checked' : ''} 
                                   data-setting="showLogs">
                            <span class="slider"></span>
                        </label>
                    </div>
                </div>
            </div>
        `;
    },
    
    // Render module settings
    renderModuleSettings() {
        return `
            <div class="settings-section active">
                <h2>Module Settings</h2>
                
                <div class="settings-group">
                    <h3>Available Modules</h3>
                    ${this.data.modules.map(module => `
                        <div class="setting-item">
                            <label>${module.name}</label>
                            <label class="switch">
                                <input type="checkbox" ${module.enabled ? 'checked' : ''} 
                                       data-module="${module.id}">
                                <span class="slider"></span>
                            </label>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    },
    
    // Render integration settings
    renderIntegrationSettings() {
        return `
            <div class="settings-section active">
                <h2>Integration Settings</h2>
                
                <div class="settings-group">
                    <h3>External Services</h3>
                    <div class="setting-item">
                        <label>API Endpoint</label>
                        <input type="url" class="form-input" placeholder="https://api.hoorone.com" 
                               data-setting="apiEndpoint">
                    </div>
                    <div class="setting-item">
                        <label>Database Connection</label>
                        <input type="text" class="form-input" placeholder="Database URL" 
                               data-setting="databaseUrl">
                    </div>
                </div>
            </div>
        `;
    },
    
    // Switch category
    switchCategory(categoryId) {
        this.state.currentCategory = categoryId;
        this.refreshView();
    },
    
    // Select layout
    selectLayout(layoutId) {
        this.data.settings.desktopLayout = layoutId;
        this.state.hasUnsavedChanges = true;
        this.updateModuleStatus();
        this.refreshView();
        
        // Apply layout immediately with notification
        if (window.DesktopManager && DesktopManager.setLayout) {
            DesktopManager.setLayout(layoutId, true);
        } else {
            // Fallback: apply layout class to desktop
            const desktop = document.querySelector('.desktop');
            if (desktop) {
                desktop.className = `desktop layout-${layoutId}`;
                HoorERP.showNotification(`Switched to ${layoutId} layout`, 'success');
            }
        }
    },
    
    // Handle setting change
    handleSettingChange(element) {
        const setting = element.dataset.setting;
        const module = element.dataset.module;
        
        if (setting) {
            let value = element.value;
            if (element.type === 'checkbox') {
                value = element.checked;
            } else if (element.type === 'number') {
                value = parseInt(value);
            }
            
            this.data.settings[setting] = value;
            this.state.hasUnsavedChanges = true;
            this.updateModuleStatus();
        }
        
        if (module) {
            const moduleData = this.data.modules.find(m => m.id === module);
            if (moduleData) {
                moduleData.enabled = element.checked;
                this.state.hasUnsavedChanges = true;
                this.updateModuleStatus();
            }
        }
    },
    
    // Save all settings
    saveAllSettings() {
        this.saveSettings();
        this.applySettings();
        HoorERP.showNotification('Settings saved successfully!', 'success');
    },
    
    // Apply settings
    applySettings() {
        // Apply theme
        if (this.data.settings.theme) {
            HoorERP.setTheme(this.data.settings.theme);
        }
        
        // Apply zoom
        if (this.data.settings.zoom) {
            HoorERP.setZoom(this.data.settings.zoom);
        }
        
        // Apply desktop settings
        if (window.DesktopManager) {
            DesktopManager.state.iconSize = this.data.settings.iconSize || 'medium';
            DesktopManager.state.showLabels = this.data.settings.showLabels !== false;
            DesktopManager.state.autoArrange = this.data.settings.autoArrange !== false;
            DesktopManager.applyDesktopSettings();
            DesktopManager.saveDesktopSettings();
        }
    },
    
    // Reset all settings
    resetAllSettings() {
        if (confirm('Are you sure you want to reset all settings to default? This action cannot be undone.')) {
            localStorage.removeItem('hoor-erp-settings');
            this.loadSettings();
            this.refreshView();
            HoorERP.showNotification('All settings have been reset to default', 'info');
        }
    },
    
    // Export settings
    exportSettings() {
        const settings = {
            ...this.data.settings,
            modules: this.data.modules,
            timestamp: new Date().toISOString()
        };
        
        const dataStr = JSON.stringify(settings, null, 2);
        const dataBlob = new Blob([dataStr], {type: 'application/json'});
        const url = URL.createObjectURL(dataBlob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = `hoor-erp-settings-${new Date().toISOString().split('T')[0]}.json`;
        link.click();
        
        URL.revokeObjectURL(url);
        HoorERP.showNotification('Settings exported successfully!', 'success');
    },
    
    // Import settings
    importSettings() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';
        
        input.onchange = (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    try {
                        const settings = JSON.parse(e.target.result);
                        this.data.settings = { ...this.data.settings, ...settings };
                        this.saveSettings();
                        this.refreshView();
                        HoorERP.showNotification('Settings imported successfully!', 'success');
                    } catch (error) {
                        HoorERP.showNotification('Invalid settings file', 'error');
                    }
                };
                reader.readAsText(file);
            }
        };
        
        input.click();
    },
    
    // Update module status
    updateModuleStatus() {
        const content = this.window.element.querySelector('.window-content');
        if (!content) return;
        
        const statusElement = content.querySelector('.settings-status');
        if (statusElement) {
            const icon = statusElement.querySelector('i');
            const text = statusElement.querySelector('span');
            
            if (this.state.hasUnsavedChanges) {
                icon.className = 'fas fa-circle text-warning';
                text.textContent = 'Unsaved Changes';
            } else {
                icon.className = 'fas fa-circle text-success';
                text.textContent = 'All Changes Saved';
            }
        }
    },
    
    // Refresh view
    refreshView() {
        const content = this.window.element.querySelector('.settings-content');
        if (content) {
            content.innerHTML = this.renderCurrentCategory();
        }
    }
};
