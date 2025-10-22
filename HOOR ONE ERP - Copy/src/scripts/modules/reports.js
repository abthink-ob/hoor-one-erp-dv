/**
 * HOOR ONE ERP - Reports Module
 * Comprehensive reporting system for all business modules
 */

window.reportsModule = {
    title: 'Reports',
    icon: 'fas fa-file-alt',
    defaultWidth: 1200,
    defaultHeight: 800,
    
    // Module data
    data: {
        reportTemplates: [],
        generatedReports: [],
        reportCategories: [],
        reportStats: {
            totalReports: 0,
            scheduledReports: 0,
            lastGenerated: null
        }
    },
    
    // Module state
    state: {
        currentView: 'dashboard', // dashboard, templates, generated, scheduled
        selectedReport: null,
        filters: {
            category: 'all',
            dateRange: 'month',
            status: 'all'
        }
    },
    
    // Initialize module
    init(window) {
        console.log('Initializing Reports Module');
        this.window = window;
        this.loadData();
        this.bindEvents();
        this.updateReportStats();
    },
    
    // Load module data
    loadData() {
        this.data.reportTemplates = [
            {
                id: 'TMP-001',
                name: 'Sales Summary Report',
                category: 'sales',
                description: 'Comprehensive sales performance report',
                frequency: 'monthly',
                lastRun: new Date('2024-01-15'),
                status: 'active'
            },
            {
                id: 'TMP-002',
                name: 'Inventory Status Report',
                category: 'inventory',
                description: 'Current inventory levels and stock status',
                frequency: 'weekly',
                lastRun: new Date('2024-01-14'),
                status: 'active'
            },
            {
                id: 'TMP-003',
                name: 'Financial Statement',
                category: 'finance',
                description: 'Complete financial overview and P&L',
                frequency: 'monthly',
                lastRun: new Date('2024-01-13'),
                status: 'active'
            }
        ];
        
        this.data.generatedReports = [
            {
                id: 'RPT-001',
                templateId: 'TMP-001',
                name: 'Sales Summary Report - January 2024',
                generatedDate: new Date('2024-01-15'),
                size: '2.5 MB',
                format: 'PDF',
                status: 'completed'
            },
            {
                id: 'RPT-002',
                templateId: 'TMP-002',
                name: 'Inventory Status Report - Week 2',
                generatedDate: new Date('2024-01-14'),
                size: '1.8 MB',
                format: 'Excel',
                status: 'completed'
            }
        ];
        
        this.data.reportCategories = [
            { id: 'sales', name: 'Sales Reports', count: 5 },
            { id: 'inventory', name: 'Inventory Reports', count: 3 },
            { id: 'finance', name: 'Financial Reports', count: 4 },
            { id: 'hr', name: 'HR Reports', count: 2 },
            { id: 'crm', name: 'CRM Reports', count: 3 }
        ];
    },
    
    // Bind module events
    bindEvents() {
        const content = this.window.element.querySelector('.window-content');
        
        content.addEventListener('click', (e) => {
            if (e.target.classList.contains('nav-btn')) {
                this.switchView(e.target.dataset.view);
            }
            
            if (e.target.classList.contains('generate-report-btn')) {
                const templateId = e.target.dataset.templateId;
                this.generateReport(templateId);
            }
            
            if (e.target.classList.contains('download-report-btn')) {
                const reportId = e.target.dataset.reportId;
                this.downloadReport(reportId);
            }
        });
    },
    
    // Render module content
    render() {
        return `
            <div class="reports-module">
                <div class="window-toolbar">
                    <div class="window-toolbar-section">
                        <button class="toolbar-btn nav-btn ${this.state.currentView === 'dashboard' ? 'active' : ''}" data-view="dashboard">
                            <i class="fas fa-tachometer-alt"></i>
                            Dashboard
                        </button>
                        <button class="toolbar-btn nav-btn ${this.state.currentView === 'templates' ? 'active' : ''}" data-view="templates">
                            <i class="fas fa-file-alt"></i>
                            Templates
                        </button>
                        <button class="toolbar-btn nav-btn ${this.state.currentView === 'generated' ? 'active' : ''}" data-view="generated">
                            <i class="fas fa-download"></i>
                            Generated
                        </button>
                        <button class="toolbar-btn nav-btn ${this.state.currentView === 'scheduled' ? 'active' : ''}" data-view="scheduled">
                            <i class="fas fa-clock"></i>
                            Scheduled
                        </button>
                    </div>
                    <div class="window-toolbar-separator"></div>
                    <div class="window-toolbar-section">
                        <button class="toolbar-btn">
                            <i class="fas fa-plus"></i>
                            New Template
                        </button>
                    </div>
                </div>
                
                <div class="reports-content">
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
            case 'templates':
                return this.renderTemplates();
            case 'generated':
                return this.renderGenerated();
            case 'scheduled':
                return this.renderScheduled();
            default:
                return this.renderDashboard();
        }
    },
    
    // Render dashboard
    renderDashboard() {
        return `
            <div class="reports-dashboard">
                <div class="dashboard-header">
                    <h2>Reports Dashboard</h2>
                    <p>Comprehensive reporting system for all business modules</p>
                </div>
                
                <div class="reports-stats">
                    <div class="stat-card">
                        <div class="stat-icon">
                            <i class="fas fa-file-alt"></i>
                        </div>
                        <div class="stat-info">
                            <div class="stat-value">${this.data.reportStats.totalReports}</div>
                            <div class="stat-label">Total Reports</div>
                        </div>
                    </div>
                    
                    <div class="stat-card">
                        <div class="stat-icon">
                            <i class="fas fa-clock"></i>
                        </div>
                        <div class="stat-info">
                            <div class="stat-value">${this.data.reportStats.scheduledReports}</div>
                            <div class="stat-label">Scheduled Reports</div>
                        </div>
                    </div>
                    
                    <div class="stat-card">
                        <div class="stat-icon">
                            <i class="fas fa-calendar"></i>
                        </div>
                        <div class="stat-info">
                            <div class="stat-value">${this.data.reportStats.lastGenerated ? Helpers.date.getRelativeTime(this.data.reportStats.lastGenerated) : 'Never'}</div>
                            <div class="stat-label">Last Generated</div>
                        </div>
                    </div>
                </div>
                
                <div class="reports-content-grid">
                    <div class="content-section">
                        <h3>Report Categories</h3>
                        <div class="categories-grid">
                            ${this.data.reportCategories.map(category => `
                                <div class="category-card">
                                    <div class="category-icon">
                                        <i class="fas fa-${this.getCategoryIcon(category.id)}"></i>
                                    </div>
                                    <div class="category-info">
                                        <div class="category-name">${category.name}</div>
                                        <div class="category-count">${category.count} reports</div>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                    
                    <div class="content-section">
                        <h3>Recent Reports</h3>
                        <div class="recent-reports">
                            ${this.data.generatedReports.slice(0, 5).map(report => `
                                <div class="report-item">
                                    <div class="report-info">
                                        <div class="report-name">${report.name}</div>
                                        <div class="report-meta">
                                            <span class="report-format">${report.format}</span>
                                            <span class="report-size">${report.size}</span>
                                        </div>
                                    </div>
                                    <div class="report-date">${Helpers.date.format(report.generatedDate, 'MM/DD/YYYY')}</div>
                                    <div class="report-actions">
                                        <button class="btn btn-sm btn-ghost download-report-btn" data-report-id="${report.id}">
                                            <i class="fas fa-download"></i>
                                        </button>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                </div>
            </div>
        `;
    },
    
    // Render templates
    renderTemplates() {
        return `
            <div class="templates-view">
                <div class="view-header">
                    <h2>Report Templates</h2>
                    <p>Predefined report templates for different business needs</p>
                </div>
                
                <div class="templates-grid">
                    ${this.data.reportTemplates.map(template => `
                        <div class="template-card">
                            <div class="template-header">
                                <div class="template-icon">
                                    <i class="fas fa-${this.getCategoryIcon(template.category)}"></i>
                                </div>
                                <div class="template-status">
                                    <span class="status-badge ${template.status}">${template.status}</span>
                                </div>
                            </div>
                            
                            <div class="template-info">
                                <h3>${template.name}</h3>
                                <p class="template-description">${template.description}</p>
                                <div class="template-meta">
                                    <div class="template-category">${template.category}</div>
                                    <div class="template-frequency">${template.frequency}</div>
                                </div>
                            </div>
                            
                            <div class="template-actions">
                                <button class="btn btn-primary generate-report-btn" data-template-id="${template.id}">
                                    <i class="fas fa-play"></i> Generate
                                </button>
                                <button class="btn btn-outline" onclick="reportsModule.editTemplate('${template.id}')">
                                    <i class="fas fa-edit"></i> Edit
                                </button>
                                <button class="btn btn-ghost" onclick="reportsModule.scheduleTemplate('${template.id}')">
                                    <i class="fas fa-clock"></i> Schedule
                                </button>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    },
    
    // Render generated reports
    renderGenerated() {
        return `
            <div class="generated-view">
                <div class="view-header">
                    <h2>Generated Reports</h2>
                    <p>Previously generated reports available for download</p>
                </div>
                
                <div class="generated-table-container">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Report Name</th>
                                <th>Template</th>
                                <th>Generated Date</th>
                                <th>Format</th>
                                <th>Size</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${this.data.generatedReports.map(report => `
                                <tr>
                                    <td>${report.name}</td>
                                    <td>${this.getTemplateName(report.templateId)}</td>
                                    <td>${Helpers.date.format(report.generatedDate, 'MM/DD/YYYY HH:mm')}</td>
                                    <td>
                                        <span class="format-badge ${report.format.toLowerCase()}">${report.format}</span>
                                    </td>
                                    <td>${report.size}</td>
                                    <td>
                                        <span class="status-badge ${report.status}">${report.status}</span>
                                    </td>
                                    <td>
                                        <div class="action-buttons">
                                            <button class="btn btn-sm btn-primary download-report-btn" data-report-id="${report.id}">
                                                <i class="fas fa-download"></i> Download
                                            </button>
                                            <button class="btn btn-sm btn-ghost" onclick="reportsModule.viewReport('${report.id}')">
                                                <i class="fas fa-eye"></i> View
                                            </button>
                                            <button class="btn btn-sm btn-ghost" onclick="reportsModule.deleteReport('${report.id}')">
                                                <i class="fas fa-trash"></i> Delete
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    },
    
    // Render scheduled reports
    renderScheduled() {
        return `
            <div class="scheduled-view">
                <div class="view-header">
                    <h2>Scheduled Reports</h2>
                    <p>Automatically scheduled reports and their status</p>
                </div>
                <div class="placeholder-content">
                    <i class="fas fa-clock"></i>
                    <p>Scheduled reports interface would be displayed here</p>
                </div>
            </div>
        `;
    },
    
    // Get category icon
    getCategoryIcon(category) {
        const icons = {
            sales: 'chart-line',
            inventory: 'boxes',
            finance: 'calculator',
            hr: 'user-tie',
            crm: 'users'
        };
        return icons[category] || 'file-alt';
    },
    
    // Get template name
    getTemplateName(templateId) {
        const template = this.data.reportTemplates.find(t => t.id === templateId);
        return template ? template.name : 'Unknown Template';
    },
    
    // Switch view
    switchView(view) {
        this.state.currentView = view;
        this.refreshView();
    },
    
    // Refresh current view
    refreshView() {
        const content = this.window.element.querySelector('.reports-content');
        content.innerHTML = this.renderCurrentView();
        this.bindEvents();
    },
    
    // Update report statistics
    updateReportStats() {
        this.data.reportStats.totalReports = this.data.generatedReports.length;
        this.data.reportStats.scheduledReports = 3; // Mock data
        this.data.reportStats.lastGenerated = this.data.generatedReports.length > 0 
            ? this.data.generatedReports[0].generatedDate 
            : null;
    },
    
    // Generate report
    generateReport(templateId) {
        const template = this.data.reportTemplates.find(t => t.id === templateId);
        if (template) {
            HoorERP.showNotification(`Generating report: ${template.name}`, 'info');
            // Simulate report generation
            setTimeout(() => {
                HoorERP.showNotification(`Report "${template.name}" generated successfully`, 'success');
            }, 2000);
        }
    },
    
    // Download report
    downloadReport(reportId) {
        const report = this.data.generatedReports.find(r => r.id === reportId);
        if (report) {
            HoorERP.showNotification(`Downloading report: ${report.name}`, 'info');
        }
    },
    
    // Edit template
    editTemplate(templateId) {
        HoorERP.showNotification(`Edit template ${templateId}`, 'info');
    },
    
    // Schedule template
    scheduleTemplate(templateId) {
        HoorERP.showNotification(`Schedule template ${templateId}`, 'info');
    },
    
    // View report
    viewReport(reportId) {
        HoorERP.showNotification(`View report ${reportId}`, 'info');
    },
    
    // Delete report
    deleteReport(reportId) {
        if (confirm('Are you sure you want to delete this report?')) {
            this.data.generatedReports = this.data.generatedReports.filter(r => r.id !== reportId);
            this.updateReportStats();
            this.refreshView();
            HoorERP.showNotification('Report deleted successfully', 'success');
        }
    }
};
