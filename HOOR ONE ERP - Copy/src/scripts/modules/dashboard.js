/**
 * HOOR ONE ERP - Main Dashboard Module
 * Central dashboard with business overview, KPIs, and quick access
 */

window.dashboardModule = {
    title: 'Dashboard',
    icon: 'fas fa-tachometer-alt',
    defaultWidth: 1400,
    defaultHeight: 900,
    
    // Module data
    data: {
        kpis: {
            totalRevenue: 0,
            totalOrders: 0,
            totalCustomers: 0,
            totalProducts: 0,
            inventoryValue: 0,
            pendingOrders: 0,
            lowStockItems: 0,
            activeUsers: 0
        },
        charts: {
            salesTrend: [],
            topProducts: [],
            customerGrowth: [],
            inventoryLevels: []
        },
        recentActivities: [],
        alerts: [],
        quickStats: {}
    },
    
    // Module state
    state: {
        currentPeriod: 'month', // today, week, month, quarter, year
        refreshInterval: 30000, // 30 seconds
        autoRefresh: true,
        selectedWidgets: new Set(['revenue', 'orders', 'customers', 'inventory']),
        layout: 'grid' // grid, list
    },
    
    // Initialize module
    init(window) {
        console.log('Initializing Dashboard Module');
        this.window = window;
        this.loadData();
        this.bindEvents();
        this.startAutoRefresh();
        this.setupWidgets();
    },
    
    // Load dashboard data
    loadData() {
        // Sample data - in real app, this would come from API
        this.data.kpis = {
            totalRevenue: 125000.50,
            totalOrders: 245,
            totalCustomers: 89,
            totalProducts: 156,
            inventoryValue: 45000.00,
            pendingOrders: 12,
            lowStockItems: 8,
            activeUsers: 15
        };
        
        this.data.charts = {
            salesTrend: [
                { date: '2024-01-01', value: 12000 },
                { date: '2024-01-02', value: 15000 },
                { date: '2024-01-03', value: 18000 },
                { date: '2024-01-04', value: 14000 },
                { date: '2024-01-05', value: 16000 },
                { date: '2024-01-06', value: 20000 },
                { date: '2024-01-07', value: 22000 }
            ],
            topProducts: [
                { name: 'Laptop Dell XPS 13', sales: 25, revenue: 24999.75 },
                { name: 'Office Chair', sales: 18, revenue: 5399.82 },
                { name: 'Wireless Mouse', sales: 45, revenue: 1349.55 },
                { name: 'Standing Desk', sales: 12, revenue: 7199.88 },
                { name: 'Monitor 27" 4K', sales: 15, revenue: 5999.85 }
            ],
            customerGrowth: [
                { month: 'Jan', new: 12, total: 89 },
                { month: 'Feb', new: 8, total: 97 },
                { month: 'Mar', new: 15, total: 112 },
                { month: 'Apr', new: 10, total: 122 },
                { month: 'May', new: 18, total: 140 },
                { month: 'Jun', new: 22, total: 162 }
            ],
            inventoryLevels: [
                { category: 'Electronics', current: 450, min: 100, max: 500 },
                { category: 'Furniture', current: 85, min: 50, max: 200 },
                { category: 'Office Supplies', current: 320, min: 200, max: 400 },
                { category: 'Accessories', current: 180, min: 100, max: 300 }
            ]
        };
        
        this.data.recentActivities = [
            {
                id: 1,
                type: 'order',
                message: 'New order #SO-001 from Ahmed Al-Rashid',
                timestamp: new Date('2024-01-15T10:30:00'),
                icon: 'fas fa-shopping-cart',
                color: 'success'
            },
            {
                id: 2,
                type: 'inventory',
                message: 'Low stock alert: Wireless Mouse (5 remaining)',
                timestamp: new Date('2024-01-15T09:15:00'),
                icon: 'fas fa-exclamation-triangle',
                color: 'warning'
            },
            {
                id: 3,
                type: 'customer',
                message: 'New customer registered: Fatima Al-Zahra',
                timestamp: new Date('2024-01-15T08:45:00'),
                icon: 'fas fa-user-plus',
                color: 'info'
            },
            {
                id: 4,
                type: 'payment',
                message: 'Payment received: $1,250.50 for order #SO-001',
                timestamp: new Date('2024-01-15T08:30:00'),
                icon: 'fas fa-dollar-sign',
                color: 'success'
            },
            {
                id: 5,
                type: 'system',
                message: 'System backup completed successfully',
                timestamp: new Date('2024-01-15T07:00:00'),
                icon: 'fas fa-database',
                color: 'info'
            }
        ];
        
        this.data.alerts = [
            {
                id: 1,
                type: 'warning',
                title: 'Low Stock Alert',
                message: '8 products are running low on stock',
                action: 'View Inventory',
                timestamp: new Date('2024-01-15T09:15:00')
            },
            {
                id: 2,
                type: 'info',
                title: 'New Order Pending',
                message: '12 orders are pending approval',
                action: 'Review Orders',
                timestamp: new Date('2024-01-15T10:00:00')
            },
            {
                id: 3,
                type: 'success',
                title: 'Monthly Target Achieved',
                message: 'Sales target for January has been achieved',
                action: 'View Report',
                timestamp: new Date('2024-01-15T11:00:00')
            }
        ];
    },
    
    // Bind module events
    bindEvents() {
        const content = this.window.element.querySelector('.window-content');
        
        // Period selector
        content.addEventListener('change', (e) => {
            if (e.target.classList.contains('period-selector')) {
                this.state.currentPeriod = e.target.value;
                this.refreshData();
            }
        });
        
        // Widget toggle
        content.addEventListener('click', (e) => {
            if (e.target.classList.contains('widget-toggle')) {
                const widget = e.target.dataset.widget;
                this.toggleWidget(widget);
            }
            
            if (e.target.classList.contains('refresh-btn')) {
                this.refreshData();
            }
            
            if (e.target.classList.contains('alert-action')) {
                const alertId = e.target.dataset.alertId;
                this.handleAlertAction(alertId);
            }
        });
        
        // Auto-refresh toggle
        const autoRefreshToggle = content.querySelector('.auto-refresh-toggle');
        if (autoRefreshToggle) {
            autoRefreshToggle.addEventListener('change', (e) => {
                this.state.autoRefresh = e.target.checked;
                if (this.state.autoRefresh) {
                    this.startAutoRefresh();
                } else {
                    this.stopAutoRefresh();
                }
            });
        }
    },
    
    // Render module content
    render() {
        return `
            <div class="dashboard-module">
                <div class="window-toolbar">
                    <div class="window-toolbar-section">
                        <h2>Business Dashboard</h2>
                    </div>
                    <div class="window-toolbar-separator"></div>
                    <div class="window-toolbar-section">
                        <select class="form-select period-selector">
                            <option value="today" ${this.state.currentPeriod === 'today' ? 'selected' : ''}>Today</option>
                            <option value="week" ${this.state.currentPeriod === 'week' ? 'selected' : ''}>This Week</option>
                            <option value="month" ${this.state.currentPeriod === 'month' ? 'selected' : ''}>This Month</option>
                            <option value="quarter" ${this.state.currentPeriod === 'quarter' ? 'selected' : ''}>This Quarter</option>
                            <option value="year" ${this.state.currentPeriod === 'year' ? 'selected' : ''}>This Year</option>
                        </select>
                    </div>
                    <div class="window-toolbar-separator"></div>
                    <div class="window-toolbar-section">
                        <button class="toolbar-btn refresh-btn">
                            <i class="fas fa-sync-alt"></i>
                            Refresh
                        </button>
                        <label class="toolbar-btn">
                            <input type="checkbox" class="auto-refresh-toggle" ${this.state.autoRefresh ? 'checked' : ''}>
                            <i class="fas fa-clock"></i>
                            Auto Refresh
                        </label>
                    </div>
                </div>
                
                <div class="dashboard-content">
                    ${this.renderKPICards()}
                    ${this.renderCharts()}
                    ${this.renderRecentActivities()}
                    ${this.renderAlerts()}
                </div>
                
                <div class="window-status-bar">
                    <div class="status-section">
                        <div class="status-item">
                            <div class="status-indicator"></div>
                            <span>Dashboard Connected</span>
                        </div>
                        <div class="status-item">
                            <span>Last updated: ${new Date().toLocaleTimeString()}</span>
                        </div>
                    </div>
                    <div class="status-section">
                        <span>Real-time data • Auto-refresh: ${this.state.autoRefresh ? 'ON' : 'OFF'}</span>
                    </div>
                </div>
            </div>
        `;
    },
    
    // Render KPI cards
    renderKPICards() {
        return `
            <div class="dashboard-section kpi-section">
                <div class="section-header">
                    <h3>Key Performance Indicators</h3>
                    <div class="widget-controls">
                        <button class="btn btn-sm btn-outline" onclick="dashboardModule.toggleWidgetLayout()">
                            <i class="fas fa-th"></i> Layout
                        </button>
                    </div>
                </div>
                
                <div class="kpi-grid">
                    <div class="kpi-card ${this.state.selectedWidgets.has('revenue') ? '' : 'hidden'}" data-widget="revenue">
                        <div class="kpi-header">
                            <div class="kpi-icon revenue">
                                <i class="fas fa-dollar-sign"></i>
                            </div>
                            <div class="kpi-trend positive">
                                <i class="fas fa-arrow-up"></i>
                                <span>+12.5%</span>
                            </div>
                        </div>
                        <div class="kpi-content">
                            <div class="kpi-value">${Helpers.number.formatCurrency(this.data.kpis.totalRevenue)}</div>
                            <div class="kpi-label">Total Revenue</div>
                            <div class="kpi-subtitle">This ${this.state.currentPeriod}</div>
                        </div>
                        <div class="kpi-actions">
                            <button class="btn btn-sm btn-ghost" onclick="HoorERP.openApp('sales')">
                                <i class="fas fa-chart-line"></i> View Details
                            </button>
                        </div>
                    </div>
                    
                    <div class="kpi-card ${this.state.selectedWidgets.has('orders') ? '' : 'hidden'}" data-widget="orders">
                        <div class="kpi-header">
                            <div class="kpi-icon orders">
                                <i class="fas fa-shopping-cart"></i>
                            </div>
                            <div class="kpi-trend positive">
                                <i class="fas fa-arrow-up"></i>
                                <span>+8.3%</span>
                            </div>
                        </div>
                        <div class="kpi-content">
                            <div class="kpi-value">${this.data.kpis.totalOrders}</div>
                            <div class="kpi-label">Total Orders</div>
                            <div class="kpi-subtitle">This ${this.state.currentPeriod}</div>
                        </div>
                        <div class="kpi-actions">
                            <button class="btn btn-sm btn-ghost" onclick="HoorERP.openApp('sales')">
                                <i class="fas fa-list"></i> View Orders
                            </button>
                        </div>
                    </div>
                    
                    <div class="kpi-card ${this.state.selectedWidgets.has('customers') ? '' : 'hidden'}" data-widget="customers">
                        <div class="kpi-header">
                            <div class="kpi-icon customers">
                                <i class="fas fa-users"></i>
                            </div>
                            <div class="kpi-trend positive">
                                <i class="fas fa-arrow-up"></i>
                                <span>+15.2%</span>
                            </div>
                        </div>
                        <div class="kpi-content">
                            <div class="kpi-value">${this.data.kpis.totalCustomers}</div>
                            <div class="kpi-label">Total Customers</div>
                            <div class="kpi-subtitle">Active customers</div>
                        </div>
                        <div class="kpi-actions">
                            <button class="btn btn-sm btn-ghost" onclick="HoorERP.openApp('crm')">
                                <i class="fas fa-user-friends"></i> View Customers
                            </button>
                        </div>
                    </div>
                    
                    <div class="kpi-card ${this.state.selectedWidgets.has('inventory') ? '' : 'hidden'}" data-widget="inventory">
                        <div class="kpi-header">
                            <div class="kpi-icon inventory">
                                <i class="fas fa-boxes"></i>
                            </div>
                            <div class="kpi-trend neutral">
                                <i class="fas fa-minus"></i>
                                <span>0.0%</span>
                            </div>
                        </div>
                        <div class="kpi-content">
                            <div class="kpi-value">${Helpers.number.formatCurrency(this.data.kpis.inventoryValue)}</div>
                            <div class="kpi-label">Inventory Value</div>
                            <div class="kpi-subtitle">Current stock value</div>
                        </div>
                        <div class="kpi-actions">
                            <button class="btn btn-sm btn-ghost" onclick="HoorERP.openApp('inventory')">
                                <i class="fas fa-warehouse"></i> View Inventory
                            </button>
                        </div>
                    </div>
                    
                    <div class="kpi-card ${this.state.selectedWidgets.has('pending') ? '' : 'hidden'}" data-widget="pending">
                        <div class="kpi-header">
                            <div class="kpi-icon warning">
                                <i class="fas fa-clock"></i>
                            </div>
                            <div class="kpi-trend negative">
                                <i class="fas fa-arrow-up"></i>
                                <span>+3</span>
                            </div>
                        </div>
                        <div class="kpi-content">
                            <div class="kpi-value">${this.data.kpis.pendingOrders}</div>
                            <div class="kpi-label">Pending Orders</div>
                            <div class="kpi-subtitle">Requires attention</div>
                        </div>
                        <div class="kpi-actions">
                            <button class="btn btn-sm btn-ghost" onclick="HoorERP.openApp('sales')">
                                <i class="fas fa-exclamation-circle"></i> Review
                            </button>
                        </div>
                    </div>
                    
                    <div class="kpi-card ${this.state.selectedWidgets.has('lowstock') ? '' : 'hidden'}" data-widget="lowstock">
                        <div class="kpi-header">
                            <div class="kpi-icon warning">
                                <i class="fas fa-exclamation-triangle"></i>
                            </div>
                            <div class="kpi-trend negative">
                                <i class="fas fa-arrow-up"></i>
                                <span>+2</span>
                            </div>
                        </div>
                        <div class="kpi-content">
                            <div class="kpi-value">${this.data.kpis.lowStockItems}</div>
                            <div class="kpi-label">Low Stock Items</div>
                            <div class="kpi-subtitle">Need reordering</div>
                        </div>
                        <div class="kpi-actions">
                            <button class="btn btn-sm btn-ghost" onclick="HoorERP.openApp('inventory')">
                                <i class="fas fa-shopping-cart"></i> Reorder
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    },
    
    // Render charts section
    renderCharts() {
        return `
            <div class="dashboard-section charts-section">
                <div class="section-header">
                    <h3>Analytics & Trends</h3>
                    <div class="chart-controls">
                        <button class="btn btn-sm btn-outline" onclick="HoorERP.openApp('analytics')">
                            <i class="fas fa-chart-bar"></i> Full Analytics
                        </button>
                    </div>
                </div>
                
                <div class="charts-grid">
                    <div class="chart-widget">
                        <div class="chart-header">
                            <h4>Sales Trend</h4>
                            <div class="chart-period">Last 7 days</div>
                        </div>
                        <div class="chart-container">
                            <div class="chart-placeholder">
                                <i class="fas fa-chart-line"></i>
                                <p>Sales trend chart</p>
                                <div class="chart-mini-data">
                                    <div class="mini-stat">
                                        <span class="mini-label">Today</span>
                                        <span class="mini-value">${Helpers.number.formatCurrency(22000)}</span>
                                    </div>
                                    <div class="mini-stat">
                                        <span class="mini-label">Yesterday</span>
                                        <span class="mini-value">${Helpers.number.formatCurrency(20000)}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="chart-widget">
                        <div class="chart-header">
                            <h4>Top Products</h4>
                            <div class="chart-period">This month</div>
                        </div>
                        <div class="chart-container">
                            <div class="top-products-list">
                                ${this.data.charts.topProducts.slice(0, 5).map((product, index) => `
                                    <div class="product-item">
                                        <div class="product-rank">${index + 1}</div>
                                        <div class="product-info">
                                            <div class="product-name">${product.name}</div>
                                            <div class="product-sales">${product.sales} sold</div>
                                        </div>
                                        <div class="product-revenue">${Helpers.number.formatCurrency(product.revenue)}</div>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    </div>
                    
                    <div class="chart-widget">
                        <div class="chart-header">
                            <h4>Customer Growth</h4>
                            <div class="chart-period">Last 6 months</div>
                        </div>
                        <div class="chart-container">
                            <div class="chart-placeholder">
                                <i class="fas fa-users"></i>
                                <p>Customer growth chart</p>
                                <div class="growth-summary">
                                    <div class="growth-stat">
                                        <span class="growth-value">+73</span>
                                        <span class="growth-label">New customers</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="chart-widget">
                        <div class="chart-header">
                            <h4>Inventory Levels</h4>
                            <div class="chart-period">Current status</div>
                        </div>
                        <div class="chart-container">
                            <div class="inventory-levels">
                                ${this.data.charts.inventoryLevels.map(category => `
                                    <div class="inventory-item">
                                        <div class="inventory-category">${category.category}</div>
                                        <div class="inventory-bar">
                                            <div class="inventory-fill" style="width: ${(category.current / category.max) * 100}%"></div>
                                        </div>
                                        <div class="inventory-stats">
                                            <span class="current">${category.current}</span>
                                            <span class="max">/ ${category.max}</span>
                                        </div>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    },
    
    // Render recent activities
    renderRecentActivities() {
        return `
            <div class="dashboard-section activities-section">
                <div class="section-header">
                    <h3>Recent Activities</h3>
                    <div class="activity-controls">
                        <button class="btn btn-sm btn-outline" onclick="dashboardModule.refreshActivities()">
                            <i class="fas fa-sync-alt"></i> Refresh
                        </button>
                    </div>
                </div>
                
                <div class="activities-list">
                    ${this.data.recentActivities.map(activity => `
                        <div class="activity-item">
                            <div class="activity-icon ${activity.color}">
                                <i class="${activity.icon}"></i>
                            </div>
                            <div class="activity-content">
                                <div class="activity-message">${activity.message}</div>
                                <div class="activity-time">${Helpers.date.getRelativeTime(activity.timestamp)}</div>
                            </div>
                            <div class="activity-actions">
                                <button class="btn btn-sm btn-ghost" onclick="dashboardModule.viewActivity(${activity.id})">
                                    <i class="fas fa-eye"></i>
                                </button>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    },
    
    // Render alerts section
    renderAlerts() {
        return `
            <div class="dashboard-section alerts-section">
                <div class="section-header">
                    <h3>Alerts & Notifications</h3>
                    <div class="alert-controls">
                        <button class="btn btn-sm btn-outline" onclick="dashboardModule.clearAllAlerts()">
                            <i class="fas fa-check-double"></i> Mark All Read
                        </button>
                    </div>
                </div>
                
                <div class="alerts-list">
                    ${this.data.alerts.map(alert => `
                        <div class="alert-item ${alert.type}">
                            <div class="alert-icon">
                                <i class="fas fa-${this.getAlertIcon(alert.type)}"></i>
                            </div>
                            <div class="alert-content">
                                <div class="alert-title">${alert.title}</div>
                                <div class="alert-message">${alert.message}</div>
                                <div class="alert-time">${Helpers.date.getRelativeTime(alert.timestamp)}</div>
                            </div>
                            <div class="alert-actions">
                                <button class="btn btn-sm btn-primary alert-action" data-alert-id="${alert.id}">
                                    ${alert.action}
                                </button>
                                <button class="btn btn-sm btn-ghost" onclick="dashboardModule.dismissAlert(${alert.id})">
                                    <i class="fas fa-times"></i>
                                </button>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    },
    
    // Get alert icon based on type
    getAlertIcon(type) {
        const icons = {
            warning: 'exclamation-triangle',
            info: 'info-circle',
            success: 'check-circle',
            error: 'times-circle'
        };
        return icons[type] || 'info-circle';
    },
    
    // Setup widgets
    setupWidgets() {
        // Initialize widget visibility based on saved preferences
        const savedWidgets = Helpers.storage.get('dashboard-widgets', ['revenue', 'orders', 'customers', 'inventory']);
        this.state.selectedWidgets = new Set(savedWidgets);
    },
    
    // Toggle widget visibility
    toggleWidget(widget) {
        if (this.state.selectedWidgets.has(widget)) {
            this.state.selectedWidgets.delete(widget);
        } else {
            this.state.selectedWidgets.add(widget);
        }
        
        // Save widget preferences
        Helpers.storage.set('dashboard-widgets', Array.from(this.state.selectedWidgets));
        this.refreshView();
    },
    
    // Toggle widget layout
    toggleWidgetLayout() {
        this.state.layout = this.state.layout === 'grid' ? 'list' : 'grid';
        this.refreshView();
    },
    
    // Start auto refresh
    startAutoRefresh() {
        if (this.refreshTimer) {
            clearInterval(this.refreshTimer);
        }
        
        this.refreshTimer = setInterval(() => {
            if (this.state.autoRefresh) {
                this.refreshData();
            }
        }, this.state.refreshInterval);
    },
    
    // Stop auto refresh
    stopAutoRefresh() {
        if (this.refreshTimer) {
            clearInterval(this.refreshTimer);
            this.refreshTimer = null;
        }
    },
    
    // Refresh data
    refreshData() {
        // Simulate data refresh
        console.log('Refreshing dashboard data...');
        this.loadData();
        this.refreshView();
        HoorERP.showNotification('Dashboard data refreshed', 'info');
    },
    
    // Refresh view
    refreshView() {
        const content = this.window.element.querySelector('.dashboard-content');
        content.innerHTML = `
            ${this.renderKPICards()}
            ${this.renderCharts()}
            ${this.renderRecentActivities()}
            ${this.renderAlerts()}
        `;
        this.bindEvents();
    },
    
    // Handle alert action
    handleAlertAction(alertId) {
        const alert = this.data.alerts.find(a => a.id == alertId);
        if (alert) {
            switch (alert.type) {
                case 'warning':
                    if (alert.title.includes('Low Stock')) {
                        HoorERP.openApp('inventory');
                    }
                    break;
                case 'info':
                    if (alert.title.includes('New Order')) {
                        HoorERP.openApp('sales');
                    }
                    break;
                case 'success':
                    if (alert.title.includes('Target')) {
                        HoorERP.openApp('analytics');
                    }
                    break;
            }
        }
    },
    
    // View activity
    viewActivity(activityId) {
        const activity = this.data.recentActivities.find(a => a.id === activityId);
        if (activity) {
            HoorERP.showNotification(`Viewing activity: ${activity.message}`, 'info');
        }
    },
    
    // Refresh activities
    refreshActivities() {
        this.loadData();
        this.refreshView();
        HoorERP.showNotification('Activities refreshed', 'info');
    },
    
    // Clear all alerts
    clearAllAlerts() {
        this.data.alerts = [];
        this.refreshView();
        HoorERP.showNotification('All alerts cleared', 'success');
    },
    
    // Dismiss alert
    dismissAlert(alertId) {
        this.data.alerts = this.data.alerts.filter(a => a.id !== alertId);
        this.refreshView();
        HoorERP.showNotification('Alert dismissed', 'info');
    },
    
    // Cleanup when module is closed
    destroy() {
        this.stopAutoRefresh();
    }
};
