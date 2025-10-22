/**
 * HOOR ONE ERP - Plugin Manager
 * Manages plugin lifecycle, installation, and marketplace integration
 */

window.PluginManager = {
    // Plugin registry
    registry: new Map(),
    installedPlugins: new Map(),
    availablePlugins: new Map(),
    
    // Plugin categories for retail/hypermarket
    categories: {
        'pos': 'Point of Sale',
        'inventory': 'Inventory Management',
        'retail': 'Retail Operations',
        'loyalty': 'Customer Loyalty',
        'analytics': 'Business Analytics',
        'finance': 'Financial Management',
        'hr': 'Human Resources',
        'supply-chain': 'Supply Chain',
        'marketing': 'Marketing & Promotions',
        'compliance': 'Regulatory Compliance',
        'integration': 'Third-party Integrations',
        'regional': 'Regional Specific',
        'industry': 'Industry Specific'
    },
    
    // Regional markets
    regions: {
        'oman': 'Oman',
        'uae': 'United Arab Emirates',
        'saudi': 'Saudi Arabia',
        'kuwait': 'Kuwait',
        'qatar': 'Qatar',
        'bahrain': 'Bahrain',
        'gcc': 'GCC Region',
        'asia': 'Asia Pacific'
    },
    
    // Plugin API version
    apiVersion: '1.0.0',
    
    // Initialize plugin manager
    init() {
        console.log('Initializing Plugin Manager...');
        this.loadInstalledPlugins();
        this.loadMarketplaceData();
        this.setupEventListeners();
        this.validatePlugins();
    },
    
    // Load installed plugins from storage
    loadInstalledPlugins() {
        const installed = JSON.parse(localStorage.getItem('hoor-erp-installed-plugins') || '[]');
        
        installed.forEach(pluginData => {
            if (this.validatePlugin(pluginData)) {
                this.installedPlugins.set(pluginData.id, pluginData);
                this.loadPlugin(pluginData);
            }
        });
        
        console.log(`Loaded ${this.installedPlugins.size} installed plugins`);
    },
    
    // Load marketplace data
    async loadMarketplaceData() {
        try {
            // In production, this would fetch from marketplace API
            const marketplaceData = await this.fetchMarketplaceData();
            
            marketplaceData.forEach(plugin => {
                this.availablePlugins.set(plugin.id, plugin);
            });
            
            console.log(`Loaded ${this.availablePlugins.size} available plugins`);
        } catch (error) {
            console.error('Failed to load marketplace data:', error);
            this.loadDefaultMarketplaceData();
        }
    },
    
    // Fetch marketplace data (mock implementation)
    async fetchMarketplaceData() {
        // Mock marketplace data for demonstration
        return [
            {
                id: 'smart-retail-customizer',
                name: 'Smart Retail Customizer Pro',
                version: '2.0.0',
                description: 'Advanced comprehensive customization suite for retail operations with AI-powered automation, workflow optimization, and smart business intelligence',
                category: 'retail',
                region: 'gcc',
                author: 'HOOR Retail Solutions',
                price: 799.99,
                currency: 'USD',
                rating: 4.9,
                downloads: 3250,
                features: ['Advanced Workflow Automation', 'Smart Dashboard Builder', 'AI-Powered Insights', 'Custom Report Generator', 'Voice Commands', 'Mobile Optimization'],
                screenshots: ['dashboard.jpg', 'customizer.jpg', 'analytics.jpg', 'mobile.jpg'],
                requirements: {
                    apiVersion: '1.0.0',
                    modules: ['inventory']
                },
                tags: ['retail', 'customization', 'automation', 'ai', 'smart', 'workflow', 'analytics'],
                lastUpdated: '2024-01-25',
                verified: true
            },
            {
                id: 'oman-tax-compliance',
                name: 'Oman Tax Compliance',
                version: '1.2.0',
                description: 'Complete tax compliance solution for Oman including VAT, WHT, and customs',
                category: 'compliance',
                region: 'oman',
                author: 'HOOR Systems',
                price: 299.99,
                currency: 'OMR',
                rating: 4.8,
                downloads: 1250,
                features: ['VAT Calculation', 'Tax Reports', 'Government Integration', 'Audit Trail'],
                screenshots: ['tax1.jpg', 'tax2.jpg'],
                requirements: {
                    apiVersion: '1.0.0',
                    modules: ['finance', 'reports']
                },
                tags: ['tax', 'compliance', 'oman', 'vat'],
                lastUpdated: '2024-01-15',
                verified: true
            },
            {
                id: 'hypermarket-pos',
                name: 'Advanced Hypermarket POS',
                version: '2.1.0',
                description: 'Complete POS solution for hypermarkets with barcode scanning, promotions, and loyalty integration',
                category: 'pos',
                region: 'gcc',
                author: 'Retail Solutions LLC',
                price: 599.99,
                currency: 'USD',
                rating: 4.9,
                downloads: 2100,
                features: ['Barcode Scanning', 'Promotions Engine', 'Loyalty Integration', 'Multi-payment'],
                screenshots: ['pos1.jpg', 'pos2.jpg', 'pos3.jpg'],
                requirements: {
                    apiVersion: '1.0.0',
                    modules: ['inventory', 'loyalty']
                },
                tags: ['pos', 'hypermarket', 'retail', 'barcode'],
                lastUpdated: '2024-01-20',
                verified: true
            },
            {
                id: 'gcc-loyalty-program',
                name: 'GCC Loyalty Program Suite',
                version: '1.5.0',
                description: 'Multi-tier loyalty program with points, rewards, and customer engagement tools',
                category: 'loyalty',
                region: 'gcc',
                author: 'Customer Engagement Pro',
                price: 399.99,
                currency: 'USD',
                rating: 4.7,
                downloads: 890,
                features: ['Points System', 'Tier Management', 'Rewards Catalog', 'SMS/Email Integration'],
                screenshots: ['loyalty1.jpg', 'loyalty2.jpg'],
                requirements: {
                    apiVersion: '1.0.0',
                    modules: ['crm', 'marketing']
                },
                tags: ['loyalty', 'rewards', 'customer', 'engagement'],
                lastUpdated: '2024-01-10',
                verified: true
            },
            {
                id: 'supply-chain-optimizer',
                name: 'AI Supply Chain Optimizer',
                version: '3.0.0',
                description: 'AI-powered supply chain optimization for demand forecasting and inventory planning',
                category: 'supply-chain',
                region: 'asia',
                author: 'AI Solutions Asia',
                price: 899.99,
                currency: 'USD',
                rating: 4.6,
                downloads: 450,
                features: ['Demand Forecasting', 'Inventory Optimization', 'Supplier Analytics', 'Cost Reduction'],
                screenshots: ['supply1.jpg', 'supply2.jpg'],
                requirements: {
                    apiVersion: '1.0.0',
                    modules: ['inventory', 'analytics', 'ai']
                },
                tags: ['ai', 'supply-chain', 'forecasting', 'optimization'],
                lastUpdated: '2024-01-25',
                verified: true
            },
            {
                id: 'retail-analytics-pro',
                name: 'Retail Analytics Pro',
                version: '2.3.0',
                description: 'Advanced retail analytics with customer behavior, sales trends, and performance insights',
                category: 'analytics',
                region: 'gcc',
                author: 'Analytics Pro',
                price: 499.99,
                currency: 'USD',
                rating: 4.8,
                downloads: 1680,
                features: ['Customer Analytics', 'Sales Trends', 'Performance KPIs', 'Predictive Analytics'],
                screenshots: ['analytics1.jpg', 'analytics2.jpg'],
                requirements: {
                    apiVersion: '1.0.0',
                    modules: ['analytics', 'dashboard']
                },
                tags: ['analytics', 'retail', 'insights', 'kpi'],
                lastUpdated: '2024-01-18',
                verified: true
            }
        ];
    },
    
    // Load default marketplace data
    loadDefaultMarketplaceData() {
        console.log('Loading default marketplace data...');
        // Fallback data would be loaded here
    },
    
    // Validate plugin structure and compatibility
    validatePlugin(plugin) {
        const required = ['id', 'name', 'version', 'main', 'apiVersion'];
        
        for (const field of required) {
            if (!plugin[field]) {
                console.error(`Plugin validation failed: missing ${field}`, plugin);
                return false;
            }
        }
        
        // Check API version compatibility
        if (!this.isApiVersionCompatible(plugin.apiVersion)) {
            console.error(`Plugin API version ${plugin.apiVersion} not compatible with ${this.apiVersion}`);
            return false;
        }
        
        return true;
    },
    
    // Check API version compatibility
    isApiVersionCompatible(pluginApiVersion) {
        // Simple version check - in production, use semver
        return pluginApiVersion === this.apiVersion;
    },
    
    // Load and initialize a plugin
    async loadPlugin(pluginData) {
        try {
            console.log(`Loading plugin: ${pluginData.name}`);
            
            // Load plugin script
            if (pluginData.main) {
                await this.loadPluginScript(pluginData.main);
            }
            
            // Initialize plugin if it has an init method
            const plugin = window[pluginData.namespace];
            if (plugin && plugin.init) {
                await plugin.init(this.createPluginAPI());
            }
            
            // Register plugin
            this.registry.set(pluginData.id, {
                ...pluginData,
                instance: plugin,
                loaded: true,
                loadedAt: new Date()
            });
            
            HoorERP.showNotification(`Plugin "${pluginData.name}" loaded successfully`, 'success');
            
        } catch (error) {
            console.error(`Failed to load plugin ${pluginData.name}:`, error);
            HoorERP.showNotification(`Failed to load plugin "${pluginData.name}"`, 'error');
        }
    },
    
    // Load plugin script dynamically
    loadPluginScript(scriptPath) {
        return new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = scriptPath;
            script.onload = resolve;
            script.onerror = reject;
            document.head.appendChild(script);
        });
    },
    
    // Create plugin API for plugins to interact with core system
    createPluginAPI() {
        return {
            version: this.apiVersion,
            
            // Core system access
            app: HoorERP,
            windowManager: WindowManager,
            
            // Plugin utilities
            createWindow: (config) => WindowManager.createWindow(config),
            showNotification: (message, type) => HoorERP.showNotification(message, type),
            
            // Data access
            storage: {
                get: (key) => localStorage.getItem(`plugin-${key}`),
                set: (key, value) => localStorage.setItem(`plugin-${key}`, value),
                remove: (key) => localStorage.removeItem(`plugin-${key}`)
            },
            
            // Event system
            events: {
                on: (event, callback) => document.addEventListener(`plugin-${event}`, callback),
                emit: (event, data) => document.dispatchEvent(new CustomEvent(`plugin-${event}`, { detail: data })),
                off: (event, callback) => document.removeEventListener(`plugin-${event}`, callback)
            },
            
            // UI utilities
            ui: {
                createElement: (tag, props, children) => this.createElement(tag, props, children),
                addMenuItem: (menu, item) => this.addMenuItem(menu, item),
                addToolbarButton: (toolbar, button) => this.addToolbarButton(toolbar, button)
            },
            
            // Regional utilities
            region: {
                current: this.getCurrentRegion(),
                currency: this.getCurrentCurrency(),
                locale: this.getCurrentLocale(),
                timezone: this.getCurrentTimezone()
            }
        };
    },
    
    // Install plugin from marketplace
    async installPlugin(pluginId) {
        try {
            const plugin = this.availablePlugins.get(pluginId);
            if (!plugin) {
                throw new Error('Plugin not found in marketplace');
            }
            
            HoorERP.showNotification(`Installing ${plugin.name}...`, 'info');
            
            // Check dependencies
            if (!await this.checkDependencies(plugin)) {
                throw new Error('Plugin dependencies not met');
            }
            
            // Download and install plugin
            const installedPlugin = await this.downloadPlugin(plugin);
            
            // Add to installed plugins
            this.installedPlugins.set(pluginId, installedPlugin);
            this.saveInstalledPlugins();
            
            // Load the plugin
            await this.loadPlugin(installedPlugin);
            
            HoorERP.showNotification(`${plugin.name} installed successfully`, 'success');
            
            // Trigger plugin installed event
            this.emitEvent('plugin-installed', { plugin: installedPlugin });
            
        } catch (error) {
            console.error('Plugin installation failed:', error);
            HoorERP.showNotification(`Installation failed: ${error.message}`, 'error');
        }
    },
    
    // Uninstall plugin
    async uninstallPlugin(pluginId) {
        try {
            const plugin = this.installedPlugins.get(pluginId);
            if (!plugin) {
                throw new Error('Plugin not installed');
            }
            
            HoorERP.showNotification(`Uninstalling ${plugin.name}...`, 'info');
            
            // Call plugin cleanup if available
            const pluginInstance = this.registry.get(pluginId);
            if (pluginInstance && pluginInstance.instance && pluginInstance.instance.cleanup) {
                await pluginInstance.instance.cleanup();
            }
            
            // Remove from registry and installed plugins
            this.registry.delete(pluginId);
            this.installedPlugins.delete(pluginId);
            this.saveInstalledPlugins();
            
            // Clean up plugin files and data
            await this.cleanupPlugin(plugin);
            
            HoorERP.showNotification(`${plugin.name} uninstalled successfully`, 'success');
            
            // Trigger plugin uninstalled event
            this.emitEvent('plugin-uninstalled', { pluginId });
            
        } catch (error) {
            console.error('Plugin uninstallation failed:', error);
            HoorERP.showNotification(`Uninstallation failed: ${error.message}`, 'error');
        }
    },
    
    // Check plugin dependencies
    async checkDependencies(plugin) {
        if (!plugin.requirements) return true;
        
        // Check required modules
        if (plugin.requirements.modules) {
            for (const module of plugin.requirements.modules) {
                if (!HoorERP.state.modules.has(module)) {
                    HoorERP.showNotification(`Required module "${module}" not available`, 'error');
                    return false;
                }
            }
        }
        
        // Check API version
        if (plugin.requirements.apiVersion && !this.isApiVersionCompatible(plugin.requirements.apiVersion)) {
            HoorERP.showNotification('Plugin API version not compatible', 'error');
            return false;
        }
        
        return true;
    },
    
    // Download plugin (mock implementation)
    async downloadPlugin(plugin) {
        // Simulate download delay
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // In production, this would download the actual plugin files
        return {
            id: plugin.id,
            name: plugin.name,
            version: plugin.version,
            description: plugin.description,
            category: plugin.category,
            region: plugin.region,
            author: plugin.author,
            apiVersion: plugin.requirements?.apiVersion || this.apiVersion,
            main: `plugins/${plugin.id}/main.js`,
            namespace: this.generateNamespace(plugin.id),
            installedAt: new Date().toISOString(),
            enabled: true
        };
    },
    
    // Generate plugin namespace
    generateNamespace(pluginId) {
        return pluginId.replace(/-/g, '_') + 'Plugin';
    },
    
    // Cleanup plugin files and data
    async cleanupPlugin(plugin) {
        // Remove plugin data from storage
        const keys = Object.keys(localStorage);
        keys.forEach(key => {
            if (key.startsWith(`plugin-${plugin.id}-`)) {
                localStorage.removeItem(key);
            }
        });
        
        // In production, would also remove plugin files
        console.log(`Cleaned up plugin: ${plugin.name}`);
    },
    
    // Save installed plugins to storage
    saveInstalledPlugins() {
        const installed = Array.from(this.installedPlugins.values());
        localStorage.setItem('hoor-erp-installed-plugins', JSON.stringify(installed));
    },
    
    // Get current region
    getCurrentRegion() {
        return localStorage.getItem('hoor-erp-region') || 'oman';
    },
    
    // Get current currency
    getCurrentCurrency() {
        const regionCurrencies = {
            'oman': 'OMR',
            'uae': 'AED',
            'saudi': 'SAR',
            'kuwait': 'KWD',
            'qatar': 'QAR',
            'bahrain': 'BHD'
        };
        return regionCurrencies[this.getCurrentRegion()] || 'USD';
    },
    
    // Get current locale
    getCurrentLocale() {
        const regionLocales = {
            'oman': 'ar-OM',
            'uae': 'ar-AE',
            'saudi': 'ar-SA',
            'kuwait': 'ar-KW',
            'qatar': 'ar-QA',
            'bahrain': 'ar-BH'
        };
        return regionLocales[this.getCurrentRegion()] || 'en-US';
    },
    
    // Get current timezone
    getCurrentTimezone() {
        const regionTimezones = {
            'oman': 'Asia/Muscat',
            'uae': 'Asia/Dubai',
            'saudi': 'Asia/Riyadh',
            'kuwait': 'Asia/Kuwait',
            'qatar': 'Asia/Qatar',
            'bahrain': 'Asia/Bahrain'
        };
        return regionTimezones[this.getCurrentRegion()] || 'UTC';
    },
    
    // Setup event listeners
    setupEventListeners() {
        // Listen for system events that plugins might be interested in
        document.addEventListener('app-ready', () => {
            this.emitEvent('system-ready', {});
        });
        
        document.addEventListener('user-login', (e) => {
            this.emitEvent('user-login', e.detail);
        });
        
        document.addEventListener('module-loaded', (e) => {
            this.emitEvent('module-loaded', e.detail);
        });
    },
    
    // Emit plugin event
    emitEvent(eventName, data) {
        document.dispatchEvent(new CustomEvent(`plugin-${eventName}`, { detail: data }));
    },
    
    // Validate all plugins
    validatePlugins() {
        this.installedPlugins.forEach((plugin, id) => {
            if (!this.validatePlugin(plugin)) {
                console.warn(`Invalid plugin detected: ${id}`);
                this.installedPlugins.delete(id);
            }
        });
        
        this.saveInstalledPlugins();
    },
    
    // Get plugin info
    getPluginInfo(pluginId) {
        return this.registry.get(pluginId) || this.installedPlugins.get(pluginId) || this.availablePlugins.get(pluginId);
    },
    
    // List plugins by category
    getPluginsByCategory(category) {
        const plugins = [];
        
        this.availablePlugins.forEach(plugin => {
            if (plugin.category === category) {
                plugins.push(plugin);
            }
        });
        
        return plugins.sort((a, b) => b.rating - a.rating);
    },
    
    // List plugins by region
    getPluginsByRegion(region) {
        const plugins = [];
        
        this.availablePlugins.forEach(plugin => {
            if (plugin.region === region || plugin.region === 'gcc' || plugin.region === 'global') {
                plugins.push(plugin);
            }
        });
        
        return plugins.sort((a, b) => b.downloads - a.downloads);
    },
    
    // Search plugins
    searchPlugins(query) {
        const results = [];
        const searchTerm = query.toLowerCase();
        
        this.availablePlugins.forEach(plugin => {
            const searchableText = [
                plugin.name,
                plugin.description,
                plugin.author,
                ...plugin.tags,
                ...plugin.features
            ].join(' ').toLowerCase();
            
            if (searchableText.includes(searchTerm)) {
                results.push(plugin);
            }
        });
        
        return results.sort((a, b) => b.rating - a.rating);
    },
    
    // Helper methods for UI creation
    createElement(tag, props = {}, children = []) {
        const element = document.createElement(tag);
        
        Object.keys(props).forEach(key => {
            if (key === 'className') {
                element.className = props[key];
            } else if (key.startsWith('on')) {
                element.addEventListener(key.substring(2).toLowerCase(), props[key]);
            } else {
                element.setAttribute(key, props[key]);
            }
        });
        
        children.forEach(child => {
            if (typeof child === 'string') {
                element.appendChild(document.createTextNode(child));
            } else {
                element.appendChild(child);
            }
        });
        
        return element;
    },
    
    // Add menu item
    addMenuItem(menu, item) {
        // Implementation would depend on menu structure
        console.log('Adding menu item:', item);
    },
    
    // Add toolbar button
    addToolbarButton(toolbar, button) {
        // Implementation would depend on toolbar structure
        console.log('Adding toolbar button:', button);
    }
};