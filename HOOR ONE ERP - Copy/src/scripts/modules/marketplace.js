/**
 * HOOR ONE ERP - Marketplace Module
 * User interface for browsing, installing, and managing plugins
 */

window.marketplaceModule = {
    title: 'Plugin Marketplace',
    icon: 'fas fa-store',
    defaultWidth: 1200,
    defaultHeight: 800,
    
    // Module state
    state: {
        currentView: 'browse', // browse, installed, categories, search
        selectedCategory: 'all',
        selectedRegion: 'all',
        searchQuery: '',
        sortBy: 'rating', // rating, downloads, price, name, date
        sortOrder: 'desc'
    },
    
    // Initialize module
    init(window) {
        console.log('Initializing Marketplace Module');
        this.window = window;
        this.bindEvents();
        this.loadMarketplaceData();
    },
    
    // Bind event handlers
    bindEvents() {
        const content = this.window.element.querySelector('.window-content');
        
        // Navigation clicks
        content.addEventListener('click', (e) => {
            if (e.target.classList.contains('nav-btn')) {
                this.switchView(e.target.dataset.view);
            }
            
            if (e.target.classList.contains('category-filter')) {
                this.filterByCategory(e.target.dataset.category);
            }
            
            if (e.target.classList.contains('region-filter')) {
                this.filterByRegion(e.target.dataset.region);
            }
            
            if (e.target.classList.contains('install-btn')) {
                this.installPlugin(e.target.dataset.pluginId);
            }
            
            if (e.target.classList.contains('uninstall-btn')) {
                this.uninstallPlugin(e.target.dataset.pluginId);
            }
            
            if (e.target.classList.contains('plugin-card')) {
                this.showPluginDetails(e.target.dataset.pluginId);
            }
        });
        
        // Search functionality
        const searchInput = content.querySelector('.marketplace-search');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.searchPlugins(e.target.value);
            });
        }
        
        // Sort functionality
        const sortSelect = content.querySelector('.sort-select');
        if (sortSelect) {
            sortSelect.addEventListener('change', (e) => {
                this.sortPlugins(e.target.value);
            });
        }
    },
    
    // Load marketplace data
    loadMarketplaceData() {
        // Data is loaded by PluginManager
        this.refreshView();
    },
    
    // Render module content
    render() {
        return `
            <div class="marketplace-module">
                <div class="window-toolbar">
                    <div class="window-toolbar-section">
                        <button class="toolbar-btn nav-btn ${this.state.currentView === 'browse' ? 'active' : ''}" data-view="browse">
                            <i class="fas fa-store"></i>
                            Browse
                        </button>
                        <button class="toolbar-btn nav-btn ${this.state.currentView === 'installed' ? 'active' : ''}" data-view="installed">
                            <i class="fas fa-download"></i>
                            Installed
                        </button>
                        <button class="toolbar-btn nav-btn ${this.state.currentView === 'categories' ? 'active' : ''}" data-view="categories">
                            <i class="fas fa-th-large"></i>
                            Categories
                        </button>
                    </div>
                    <div class="window-toolbar-separator"></div>
                    <div class="window-toolbar-section">
                        <div class="search-input-container">
                            <i class="fas fa-search search-icon"></i>
                            <input type="text" class="form-input marketplace-search" placeholder="Search plugins...">
                        </div>
                        <select class="form-select sort-select">
                            <option value="rating">Sort by Rating</option>
                            <option value="downloads">Sort by Downloads</option>
                            <option value="price">Sort by Price</option>
                            <option value="name">Sort by Name</option>
                            <option value="date">Sort by Date</option>
                        </select>
                    </div>
                </div>
                
                <div class="marketplace-content">
                    <div class="marketplace-sidebar">
                        ${this.renderSidebar()}
                    </div>
                    
                    <div class="marketplace-main">
                        ${this.renderMainContent()}
                    </div>
                </div>
                
                <div class="window-status-bar">
                    <div class="status-section">
                        <div class="status-item">
                            <div class="status-indicator"></div>
                            <span>Marketplace Connected</span>
                        </div>
                        <div class="status-item">
                            <span>Region: ${PluginManager.regions[PluginManager.getCurrentRegion()]}</span>
                        </div>
                    </div>
                    <div class="status-section">
                        <span>${PluginManager.availablePlugins.size} plugins available</span>
                    </div>
                </div>
            </div>
        `;
    },
    
    // Render sidebar with filters
    renderSidebar() {
        return `
            <div class="sidebar-section">
                <h3>Categories</h3>
                <div class="filter-list">
                    <div class="filter-item category-filter ${this.state.selectedCategory === 'all' ? 'active' : ''}" data-category="all">
                        <i class="fas fa-th"></i>
                        <span>All Categories</span>
                        <span class="count">${PluginManager.availablePlugins.size}</span>
                    </div>
                    ${Object.entries(PluginManager.categories).map(([key, name]) => `
                        <div class="filter-item category-filter ${this.state.selectedCategory === key ? 'active' : ''}" data-category="${key}">
                            <i class="fas ${this.getCategoryIcon(key)}"></i>
                            <span>${name}</span>
                            <span class="count">${this.getCategoryCount(key)}</span>
                        </div>
                    `).join('')}
                </div>
            </div>
            
            <div class="sidebar-section">
                <h3>Regions</h3>
                <div class="filter-list">
                    <div class="filter-item region-filter ${this.state.selectedRegion === 'all' ? 'active' : ''}" data-region="all">
                        <i class="fas fa-globe"></i>
                        <span>All Regions</span>
                    </div>
                    ${Object.entries(PluginManager.regions).map(([key, name]) => `
                        <div class="filter-item region-filter ${this.state.selectedRegion === key ? 'active' : ''}" data-region="${key}">
                            <i class="fas fa-map-marker-alt"></i>
                            <span>${name}</span>
                            <span class="count">${this.getRegionCount(key)}</span>
                        </div>
                    `).join('')}
                </div>
            </div>
            
            <div class="sidebar-section">
                <h3>Price Range</h3>
                <div class="price-filters">
                    <label class="checkbox-label">
                        <input type="checkbox" class="price-filter" data-range="free">
                        <span>Free</span>
                    </label>
                    <label class="checkbox-label">
                        <input type="checkbox" class="price-filter" data-range="0-100">
                        <span>$0 - $100</span>
                    </label>
                    <label class="checkbox-label">
                        <input type="checkbox" class="price-filter" data-range="100-500">
                        <span>$100 - $500</span>
                    </label>
                    <label class="checkbox-label">
                        <input type="checkbox" class="price-filter" data-range="500+">
                        <span>$500+</span>
                    </label>
                </div>
            </div>
        `;
    },
    
    // Render main content area
    renderMainContent() {
        switch (this.state.currentView) {
            case 'browse':
                return this.renderBrowseView();
            case 'installed':
                return this.renderInstalledView();
            case 'categories':
                return this.renderCategoriesView();
            default:
                return this.renderBrowseView();
        }
    },
    
    // Render browse view
    renderBrowseView() {
        const plugins = this.getFilteredPlugins();
        
        return `
            <div class="marketplace-header">
                <h2>Browse Plugins</h2>
                <p>Discover and install plugins to extend your HOOR ONE ERP system</p>
            </div>
            
            <div class="featured-section">
                <h3>Featured for ${PluginManager.regions[PluginManager.getCurrentRegion()]}</h3>
                <div class="plugin-grid featured">
                    ${this.renderFeaturedPlugins()}
                </div>
            </div>
            
            <div class="plugins-section">
                <div class="section-header">
                    <h3>All Plugins (${plugins.length})</h3>
                    <div class="view-toggle">
                        <button class="btn btn-sm view-btn active" data-view="grid">
                            <i class="fas fa-th"></i>
                        </button>
                        <button class="btn btn-sm view-btn" data-view="list">
                            <i class="fas fa-list"></i>
                        </button>
                    </div>
                </div>
                <div class="plugin-grid">
                    ${plugins.map(plugin => this.renderPluginCard(plugin)).join('')}
                </div>
            </div>
        `;
    },
    
    // Render installed view
    renderInstalledView() {
        const installedPlugins = Array.from(PluginManager.installedPlugins.values());
        
        return `
            <div class="marketplace-header">
                <h2>Installed Plugins</h2>
                <p>Manage your installed plugins</p>
            </div>
            
            <div class="installed-stats">
                <div class="stat-card">
                    <div class="stat-icon">
                        <i class="fas fa-download"></i>
                    </div>
                    <div class="stat-info">
                        <div class="stat-value">${installedPlugins.length}</div>
                        <div class="stat-label">Installed</div>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon success">
                        <i class="fas fa-check-circle"></i>
                    </div>
                    <div class="stat-info">
                        <div class="stat-value">${installedPlugins.filter(p => p.enabled).length}</div>
                        <div class="stat-label">Active</div>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon warning">
                        <i class="fas fa-exclamation-triangle"></i>
                    </div>
                    <div class="stat-info">
                        <div class="stat-value">0</div>
                        <div class="stat-label">Updates</div>
                    </div>
                </div>
            </div>
            
            <div class="installed-plugins">
                ${installedPlugins.length > 0 ? 
                    installedPlugins.map(plugin => this.renderInstalledPluginCard(plugin)).join('') :
                    '<div class="empty-state"><i class="fas fa-download"></i><h3>No plugins installed</h3><p>Browse the marketplace to install plugins</p></div>'
                }
            </div>
        `;
    },
    
    // Render categories view
    renderCategoriesView() {
        return `
            <div class="marketplace-header">
                <h2>Plugin Categories</h2>
                <p>Browse plugins by category</p>
            </div>
            
            <div class="categories-grid">
                ${Object.entries(PluginManager.categories).map(([key, name]) => `
                    <div class="category-card category-filter" data-category="${key}">
                        <div class="category-icon">
                            <i class="fas ${this.getCategoryIcon(key)}"></i>
                        </div>
                        <div class="category-info">
                            <h3>${name}</h3>
                            <p>${this.getCategoryDescription(key)}</p>
                            <div class="category-stats">
                                <span class="plugin-count">${this.getCategoryCount(key)} plugins</span>
                            </div>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    },
    
    // Render featured plugins
    renderFeaturedPlugins() {
        const currentRegion = PluginManager.getCurrentRegion();
        const featured = Array.from(PluginManager.availablePlugins.values())
            .filter(plugin => plugin.region === currentRegion || plugin.region === 'gcc')
            .sort((a, b) => b.rating - a.rating)
            .slice(0, 3);
        
        return featured.map(plugin => this.renderPluginCard(plugin, true)).join('');
    },
    
    // Render plugin card
    renderPluginCard(plugin, featured = false) {
        const isInstalled = PluginManager.installedPlugins.has(plugin.id);
        
        return `
            <div class="plugin-card ${featured ? 'featured' : ''}" data-plugin-id="${plugin.id}">
                <div class="plugin-header">
                    <div class="plugin-icon">
                        <i class="fas ${this.getCategoryIcon(plugin.category)}"></i>
                    </div>
                    <div class="plugin-badges">
                        ${plugin.verified ? '<span class="badge verified"><i class="fas fa-check-circle"></i> Verified</span>' : ''}
                        ${plugin.region !== 'global' ? `<span class="badge region">${PluginManager.regions[plugin.region]}</span>` : ''}
                    </div>
                </div>
                
                <div class="plugin-info">
                    <h3 class="plugin-name">${plugin.name}</h3>
                    <p class="plugin-description">${plugin.description}</p>
                    <div class="plugin-author">by ${plugin.author}</div>
                </div>
                
                <div class="plugin-stats">
                    <div class="stat">
                        <i class="fas fa-star"></i>
                        <span>${plugin.rating}</span>
                    </div>
                    <div class="stat">
                        <i class="fas fa-download"></i>
                        <span>${plugin.downloads.toLocaleString()}</span>
                    </div>
                    <div class="stat">
                        <i class="fas fa-tag"></i>
                        <span>${plugin.price > 0 ? `$${plugin.price}` : 'Free'}</span>
                    </div>
                </div>
                
                <div class="plugin-features">
                    ${plugin.features.slice(0, 3).map(feature => `<span class="feature-tag">${feature}</span>`).join('')}
                </div>
                
                <div class="plugin-actions">
                    ${isInstalled ? 
                        '<button class="btn btn-success btn-sm" disabled><i class="fas fa-check"></i> Installed</button>' :
                        `<button class="btn btn-primary btn-sm install-btn" data-plugin-id="${plugin.id}"><i class="fas fa-download"></i> Install</button>`
                    }
                    <button class="btn btn-outline btn-sm" onclick="marketplaceModule.showPluginDetails('${plugin.id}')">
                        <i class="fas fa-info-circle"></i> Details
                    </button>
                </div>
            </div>
        `;
    },
    
    // Render installed plugin card
    renderInstalledPluginCard(plugin) {
        return `
            <div class="installed-plugin-card">
                <div class="plugin-header">
                    <div class="plugin-icon">
                        <i class="fas ${this.getCategoryIcon(plugin.category)}"></i>
                    </div>
                    <div class="plugin-status">
                        <span class="status-badge ${plugin.enabled ? 'active' : 'inactive'}">
                            ${plugin.enabled ? 'Active' : 'Inactive'}
                        </span>
                    </div>
                </div>
                
                <div class="plugin-info">
                    <h3>${plugin.name}</h3>
                    <p>${plugin.description}</p>
                    <div class="plugin-meta">
                        <span>Version: ${plugin.version}</span>
                        <span>Installed: ${new Date(plugin.installedAt).toLocaleDateString()}</span>
                    </div>
                </div>
                
                <div class="plugin-actions">
                    <button class="btn btn-outline btn-sm" onclick="marketplaceModule.togglePlugin('${plugin.id}')">
                        <i class="fas ${plugin.enabled ? 'fa-pause' : 'fa-play'}"></i>
                        ${plugin.enabled ? 'Disable' : 'Enable'}
                    </button>
                    <button class="btn btn-outline btn-sm" onclick="marketplaceModule.configurePlugin('${plugin.id}')">
                        <i class="fas fa-cog"></i> Configure
                    </button>
                    <button class="btn btn-danger btn-sm uninstall-btn" data-plugin-id="${plugin.id}">
                        <i class="fas fa-trash"></i> Uninstall
                    </button>
                </div>
            </div>
        `;
    },
    
    // Get filtered plugins based on current filters
    getFilteredPlugins() {
        let plugins = Array.from(PluginManager.availablePlugins.values());
        
        // Filter by category
        if (this.state.selectedCategory !== 'all') {
            plugins = plugins.filter(plugin => plugin.category === this.state.selectedCategory);
        }
        
        // Filter by region
        if (this.state.selectedRegion !== 'all') {
            plugins = plugins.filter(plugin => 
                plugin.region === this.state.selectedRegion || 
                plugin.region === 'gcc' || 
                plugin.region === 'global'
            );
        }
        
        // Filter by search query
        if (this.state.searchQuery) {
            plugins = PluginManager.searchPlugins(this.state.searchQuery);
        }
        
        // Sort plugins
        plugins.sort((a, b) => {
            const order = this.state.sortOrder === 'asc' ? 1 : -1;
            
            switch (this.state.sortBy) {
                case 'rating':
                    return (b.rating - a.rating) * order;
                case 'downloads':
                    return (b.downloads - a.downloads) * order;
                case 'price':
                    return (a.price - b.price) * order;
                case 'name':
                    return a.name.localeCompare(b.name) * order;
                case 'date':
                    return (new Date(b.lastUpdated) - new Date(a.lastUpdated)) * order;
                default:
                    return 0;
            }
        });
        
        return plugins;
    },
    
    // Get category icon
    getCategoryIcon(category) {
        const icons = {
            'pos': 'fa-cash-register',
            'inventory': 'fa-boxes',
            'retail': 'fa-store',
            'loyalty': 'fa-heart',
            'analytics': 'fa-chart-bar',
            'finance': 'fa-calculator',
            'hr': 'fa-users',
            'supply-chain': 'fa-truck',
            'marketing': 'fa-bullhorn',
            'compliance': 'fa-shield-alt',
            'integration': 'fa-plug',
            'regional': 'fa-map-marker-alt',
            'industry': 'fa-industry'
        };
        return icons[category] || 'fa-puzzle-piece';
    },
    
    // Get category description
    getCategoryDescription(category) {
        const descriptions = {
            'pos': 'Point of sale systems and payment processing',
            'inventory': 'Stock management and warehouse operations',
            'retail': 'Retail-specific features and workflows',
            'loyalty': 'Customer loyalty and rewards programs',
            'analytics': 'Business intelligence and reporting',
            'finance': 'Financial management and accounting',
            'hr': 'Human resources and payroll',
            'supply-chain': 'Supply chain and logistics management',
            'marketing': 'Marketing campaigns and promotions',
            'compliance': 'Regulatory compliance and reporting',
            'integration': 'Third-party system integrations',
            'regional': 'Region-specific features and compliance',
            'industry': 'Industry-specific solutions'
        };
        return descriptions[category] || 'Specialized plugins for your business';
    },
    
    // Get category count
    getCategoryCount(category) {
        return Array.from(PluginManager.availablePlugins.values())
            .filter(plugin => plugin.category === category).length;
    },
    
    // Get region count
    getRegionCount(region) {
        return Array.from(PluginManager.availablePlugins.values())
            .filter(plugin => plugin.region === region).length;
    },
    
    // Switch view
    switchView(view) {
        this.state.currentView = view;
        this.refreshView();
    },
    
    // Filter by category
    filterByCategory(category) {
        this.state.selectedCategory = category;
        this.refreshView();
    },
    
    // Filter by region
    filterByRegion(region) {
        this.state.selectedRegion = region;
        this.refreshView();
    },
    
    // Search plugins
    searchPlugins(query) {
        this.state.searchQuery = query;
        this.refreshView();
    },
    
    // Sort plugins
    sortPlugins(sortBy) {
        this.state.sortBy = sortBy;
        this.refreshView();
    },
    
    // Install plugin
    async installPlugin(pluginId) {
        await PluginManager.installPlugin(pluginId);
        this.refreshView();
    },
    
    // Uninstall plugin
    async uninstallPlugin(pluginId) {
        if (confirm('Are you sure you want to uninstall this plugin?')) {
            await PluginManager.uninstallPlugin(pluginId);
            this.refreshView();
        }
    },
    
    // Show plugin details
    showPluginDetails(pluginId) {
        const plugin = PluginManager.getPluginInfo(pluginId);
        if (!plugin) return;
        
        // Create plugin details modal
        const modal = this.createPluginDetailsModal(plugin);
        document.body.appendChild(modal);
        modal.classList.add('show');
    },
    
    // Create plugin details modal
    createPluginDetailsModal(plugin) {
        const modal = document.createElement('div');
        modal.className = 'modal-overlay';
        modal.innerHTML = `
            <div class="modal modal-lg">
                <div class="modal-header">
                    <div class="modal-title">
                        <i class="fas ${this.getCategoryIcon(plugin.category)}"></i>
                        ${plugin.name}
                    </div>
                    <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    <div class="plugin-details">
                        <div class="plugin-overview">
                            <div class="plugin-meta">
                                <div class="meta-item">
                                    <strong>Version:</strong> ${plugin.version}
                                </div>
                                <div class="meta-item">
                                    <strong>Author:</strong> ${plugin.author}
                                </div>
                                <div class="meta-item">
                                    <strong>Category:</strong> ${PluginManager.categories[plugin.category]}
                                </div>
                                <div class="meta-item">
                                    <strong>Region:</strong> ${PluginManager.regions[plugin.region]}
                                </div>
                                <div class="meta-item">
                                    <strong>Price:</strong> ${plugin.price > 0 ? `$${plugin.price}` : 'Free'}
                                </div>
                                <div class="meta-item">
                                    <strong>Rating:</strong> ${plugin.rating}/5 (${plugin.downloads} downloads)
                                </div>
                            </div>
                            <div class="plugin-description">
                                <h4>Description</h4>
                                <p>${plugin.description}</p>
                            </div>
                        </div>
                        
                        <div class="plugin-features">
                            <h4>Features</h4>
                            <ul>
                                ${plugin.features.map(feature => `<li>${feature}</li>`).join('')}
                            </ul>
                        </div>
                        
                        <div class="plugin-requirements">
                            <h4>Requirements</h4>
                            <div class="requirements-list">
                                <div class="requirement">
                                    <strong>API Version:</strong> ${plugin.requirements?.apiVersion || 'Any'}
                                </div>
                                ${plugin.requirements?.modules ? `
                                    <div class="requirement">
                                        <strong>Required Modules:</strong> ${plugin.requirements.modules.join(', ')}
                                    </div>
                                ` : ''}
                            </div>
                        </div>
                        
                        <div class="plugin-tags">
                            <h4>Tags</h4>
                            <div class="tag-list">
                                ${plugin.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
                            </div>
                        </div>
                    </div>
                </div>
                <div class="modal-footer">
                    ${PluginManager.installedPlugins.has(plugin.id) ? 
                        '<button class="btn btn-success" disabled><i class="fas fa-check"></i> Already Installed</button>' :
                        `<button class="btn btn-primary" onclick="marketplaceModule.installPlugin('${plugin.id}'); this.closest('.modal-overlay').remove();"><i class="fas fa-download"></i> Install Plugin</button>`
                    }
                    <button class="btn btn-outline" onclick="this.closest('.modal-overlay').remove()">Close</button>
                </div>
            </div>
        `;
        
        return modal;
    },
    
    // Toggle plugin enable/disable
    togglePlugin(pluginId) {
        const plugin = PluginManager.installedPlugins.get(pluginId);
        if (plugin) {
            plugin.enabled = !plugin.enabled;
            PluginManager.saveInstalledPlugins();
            this.refreshView();
            HoorERP.showNotification(`Plugin ${plugin.enabled ? 'enabled' : 'disabled'}`, 'info');
        }
    },
    
    // Configure plugin
    configurePlugin(pluginId) {
        HoorERP.showNotification('Plugin configuration not implemented yet', 'info');
    },
    
    // Refresh current view
    refreshView() {
        const content = this.window.element.querySelector('.window-content');
        content.innerHTML = this.render();
        this.bindEvents();
    }
};