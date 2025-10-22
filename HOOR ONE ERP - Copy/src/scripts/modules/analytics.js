/**
 * HOOR ONE ERP - Analytics Module
 * Advanced analytics, reporting, and business intelligence
 */

window.analyticsModule = {
    title: 'Analytics',
    icon: 'fas fa-chart-bar',
    defaultWidth: 1400,
    defaultHeight: 900,
    
    // Module data
    data: {
        metrics: [],
        reports: [],
        dashboards: [],
        analyticsStats: {
            totalReports: 0,
            activeDashboards: 0,
            dataPoints: 0,
            lastUpdated: null
        }
    },
    
    // Module state
    state: {
        currentView: 'dashboard', // dashboard, reports, dashboards, insights
        selectedReport: null,
        filters: {
            dateRange: 'month',
            category: 'all',
            type: 'all'
        }
    },
    
    // Initialize module
    init(window) {
        console.log('Initializing Analytics Module');
        this.window = window;
        this.loadData();
        this.bindEvents();
        this.updateAnalyticsStats();
    },
    
    // Load module data
    loadData() {
        this.data.metrics = [
            {
                id: 'MET-001',
                name: 'Sales Performance',
                value: 125000.50,
                change: 12.5,
                trend: 'up',
                category: 'sales'
            },
            {
                id: 'MET-002',
                name: 'Customer Growth',
                value: 89,
                change: 8.3,
                trend: 'up',
                category: 'customers'
            }
        ];
        
        this.data.reports = [
            {
                id: 'RPT-001',
                name: 'Monthly Sales Report',
                type: 'sales',
                lastRun: new Date('2024-01-15'),
                status: 'completed',
                size: '2.5 MB'
            },
            {
                id: 'RPT-002',
                name: 'Customer Analysis',
                type: 'customers',
                lastRun: new Date('2024-01-14'),
                status: 'completed',
                size: '1.8 MB'
            }
        ];
    },
    
    // Bind module events
    bindEvents() {
        const content = this.window.element.querySelector('.window-content');
        
        content.addEventListener('click', (e) => {
            if (e.target.classList.contains('nav-btn')) {
                this.switchView(e.target.dataset.view);
            }
        });
    },
    
    // Render module content
    render() {
        return `
            <div class="analytics-module">
                <div class="window-toolbar">
                    <div class="window-toolbar-section">
                        <button class="toolbar-btn nav-btn ${this.state.currentView === 'dashboard' ? 'active' : ''}" data-view="dashboard">
                            <i class="fas fa-tachometer-alt"></i>
                            Dashboard
                        </button>
                        <button class="toolbar-btn nav-btn ${this.state.currentView === 'reports' ? 'active' : ''}" data-view="reports">
                            <i class="fas fa-file-alt"></i>
                            Reports
                        </button>
                        <button class="toolbar-btn nav-btn ${this.state.currentView === 'dashboards' ? 'active' : ''}" data-view="dashboards">
                            <i class="fas fa-th-large"></i>
                            Dashboards
                        </button>
                        <button class="toolbar-btn nav-btn ${this.state.currentView === 'insights' ? 'active' : ''}" data-view="insights">
                            <i class="fas fa-lightbulb"></i>
                            Insights
                        </button>
                    </div>
                </div>
                
                <div class="analytics-content">
                    ${this.renderCurrentView()}
                </div>
            </div>
        `;
    },
    
    // Render current view
    renderCurrentView() {
        switch (this.state.currentView) {
            case 'dashboard':
                return this.renderDashboard();
            case 'reports':
                return this.renderReports();
            case 'dashboards':
                return this.renderDashboards();
            case 'insights':
                return this.renderInsights();
            default:
                return this.renderDashboard();
        }
    },
    
    // Render dashboard
    renderDashboard() {
        return `
            <div class="analytics-dashboard">
                <div class="dashboard-header">
                    <h2>Analytics Dashboard</h2>
                    <p>Business intelligence and data insights</p>
                </div>
                
                <div class="analytics-stats">
                    <div class="stat-card">
                        <div class="stat-icon">
                            <i class="fas fa-chart-line"></i>
                        </div>
                        <div class="stat-info">
                            <div class="stat-value">${this.data.analyticsStats.totalReports}</div>
                            <div class="stat-label">Total Reports</div>
                        </div>
                    </div>
                    
                    <div class="stat-card">
                        <div class="stat-icon">
                            <i class="fas fa-th-large"></i>
                        </div>
                        <div class="stat-info">
                            <div class="stat-value">${this.data.analyticsStats.activeDashboards}</div>
                            <div class="stat-label">Active Dashboards</div>
                        </div>
                    </div>
                    
                    <div class="stat-card">
                        <div class="stat-icon">
                            <i class="fas fa-database"></i>
                        </div>
                        <div class="stat-info">
                            <div class="stat-value">${this.data.analyticsStats.dataPoints}</div>
                            <div class="stat-label">Data Points</div>
                        </div>
                    </div>
                    
                    <div class="stat-card">
                        <div class="stat-icon">
                            <i class="fas fa-clock"></i>
                        </div>
                        <div class="stat-info">
                            <div class="stat-value">${this.data.analyticsStats.lastUpdated ? Helpers.date.getRelativeTime(this.data.analyticsStats.lastUpdated) : 'Never'}</div>
                            <div class="stat-label">Last Updated</div>
                        </div>
                    </div>
                </div>
                
                <div class="analytics-content-grid">
                    <div class="content-section">
                        <h3>Key Metrics</h3>
                        <div class="metrics-list">
                            ${this.data.metrics.map(metric => `
                                <div class="metric-item">
                                    <div class="metric-name">${metric.name}</div>
                                    <div class="metric-value">${Helpers.number.format(metric.value)}</div>
                                    <div class="metric-change ${metric.trend}">
                                        <i class="fas fa-arrow-${metric.trend}"></i>
                                        <span>${metric.change}%</span>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                    
                    <div class="content-section">
                        <h3>Recent Reports</h3>
                        <div class="reports-summary">
                            ${this.data.reports.map(report => `
                                <div class="report-item">
                                    <div class="report-name">${report.name}</div>
                                    <div class="report-meta">
                                        <span class="report-type">${report.type}</span>
                                        <span class="report-size">${report.size}</span>
                                    </div>
                                    <div class="report-status">
                                        <span class="status-badge ${report.status}">${report.status}</span>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                </div>
            </div>
        `;
    },
    
    // Render reports
    renderReports() {
        return `
            <div class="reports-view">
                <div class="view-header">
                    <h2>Analytics Reports</h2>
                </div>
                <div class="placeholder-content">
                    <i class="fas fa-file-alt"></i>
                    <p>Advanced reporting interface would be displayed here</p>
                </div>
            </div>
        `;
    },
    
    // Render dashboards
    renderDashboards() {
        return `
            <div class="dashboards-view">
                <div class="view-header">
                    <h2>Custom Dashboards</h2>
                </div>
                <div class="placeholder-content">
                    <i class="fas fa-th-large"></i>
                    <p>Dashboard builder interface would be displayed here</p>
                </div>
            </div>
        `;
    },
    
    // Render insights
    renderInsights() {
        return `
            <div class="insights-view">
                <div class="view-header">
                    <h2>Data Insights</h2>
                </div>
                <div class="placeholder-content">
                    <i class="fas fa-lightbulb"></i>
                    <p>AI-powered insights interface would be displayed here</p>
                </div>
            </div>
        `;
    },
    
    // Switch view
    switchView(view) {
        this.state.currentView = view;
        this.refreshView();
    },
    
    // Refresh current view
    refreshView() {
        const content = this.window.element.querySelector('.analytics-content');
        content.innerHTML = this.renderCurrentView();
        this.bindEvents();
    },
    
    // Update analytics statistics
    updateAnalyticsStats() {
        this.data.analyticsStats.totalReports = this.data.reports.length;
        this.data.analyticsStats.activeDashboards = 3; // Mock data
        this.data.analyticsStats.dataPoints = 1250; // Mock data
        this.data.analyticsStats.lastUpdated = new Date();
    }
};
