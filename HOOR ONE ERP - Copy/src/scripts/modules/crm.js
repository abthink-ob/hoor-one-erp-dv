/**
 * HOOR ONE ERP - Customer Relationship Management Module
 * Handles customer management, interactions, leads, and communication tracking
 */

window.crmModule = {
    title: 'Customer Relationship Management',
    icon: 'fas fa-users',
    defaultWidth: 1200,
    defaultHeight: 800,
    
    // Module data
    data: {
        customers: [],
        leads: [],
        interactions: [],
        campaigns: [],
        segments: [],
        crmStats: {
            totalCustomers: 0,
            activeLeads: 0,
            totalInteractions: 0,
            conversionRate: 0,
            averageLifetimeValue: 0
        }
    },
    
    // Module state
    state: {
        currentView: 'dashboard', // dashboard, customers, leads, interactions, campaigns, analytics
        selectedCustomer: null,
        selectedLead: null,
        filters: {
            status: 'all',
            segment: 'all',
            source: 'all',
            dateRange: 'month'
        },
        sortBy: 'name',
        sortOrder: 'asc'
    },
    
    // Initialize module
    init(window) {
        console.log('Initializing CRM Module');
        this.window = window;
        this.loadData();
        this.bindEvents();
        this.updateCRMStats();
    },
    
    // Load module data
    loadData() {
        // Sample data - in real app, this would come from API
        this.data.customers = [
            {
                id: 'CUST-001',
                name: 'Ahmed Al-Rashid',
                email: 'ahmed@example.com',
                phone: '+968-9123-4567',
                address: 'Muscat, Oman',
                company: 'Al-Rashid Trading',
                position: 'CEO',
                status: 'active',
                segment: 'vip',
                source: 'referral',
                totalOrders: 15,
                totalSpent: 25000.50,
                lastOrder: new Date('2024-01-15'),
                lastInteraction: new Date('2024-01-15'),
                notes: 'High-value customer, prefers premium products',
                tags: ['vip', 'premium', 'loyal'],
                createdDate: new Date('2023-06-15')
            },
            {
                id: 'CUST-002',
                name: 'Fatima Al-Zahra',
                email: 'fatima@example.com',
                phone: '+968-9234-5678',
                address: 'Salalah, Oman',
                company: 'Al-Zahra Enterprises',
                position: 'Manager',
                status: 'active',
                segment: 'regular',
                source: 'website',
                totalOrders: 8,
                totalSpent: 8500.75,
                lastOrder: new Date('2024-01-14'),
                lastInteraction: new Date('2024-01-14'),
                notes: 'Interested in office furniture and supplies',
                tags: ['office', 'furniture', 'regular'],
                createdDate: new Date('2023-08-20')
            },
            {
                id: 'CUST-003',
                name: 'Mohammed Al-Said',
                email: 'mohammed@example.com',
                phone: '+968-9345-6789',
                address: 'Nizwa, Oman',
                company: 'Al-Said Group',
                position: 'Director',
                status: 'vip',
                segment: 'enterprise',
                source: 'trade-show',
                totalOrders: 25,
                totalSpent: 45000.00,
                lastOrder: new Date('2024-01-13'),
                lastInteraction: new Date('2024-01-13'),
                notes: 'Enterprise client, bulk orders, long-term relationship',
                tags: ['enterprise', 'bulk', 'vip'],
                createdDate: new Date('2023-03-10')
            }
        ];
        
        this.data.leads = [
            {
                id: 'LEAD-001',
                name: 'Sara Al-Mansouri',
                email: 'sara@newcompany.com',
                phone: '+968-9456-7890',
                company: 'New Tech Solutions',
                position: 'IT Manager',
                status: 'qualified',
                source: 'website',
                score: 85,
                estimatedValue: 15000.00,
                expectedCloseDate: new Date('2024-02-15'),
                lastContact: new Date('2024-01-10'),
                notes: 'Interested in bulk electronics purchase',
                tags: ['electronics', 'bulk', 'qualified'],
                createdDate: new Date('2024-01-05')
            },
            {
                id: 'LEAD-002',
                name: 'Omar Al-Hashimi',
                email: 'omar@startup.com',
                phone: '+968-9567-8901',
                company: 'Startup Hub',
                position: 'Founder',
                status: 'prospect',
                source: 'social-media',
                score: 65,
                estimatedValue: 8000.00,
                expectedCloseDate: new Date('2024-03-01'),
                lastContact: new Date('2024-01-08'),
                notes: 'Startup looking for office setup',
                tags: ['startup', 'office', 'prospect'],
                createdDate: new Date('2024-01-02')
            }
        ];
        
        this.data.interactions = [
            {
                id: 'INT-001',
                customerId: 'CUST-001',
                customerName: 'Ahmed Al-Rashid',
                type: 'call',
                subject: 'Product inquiry',
                description: 'Customer called to inquire about new laptop models',
                date: new Date('2024-01-15'),
                duration: 15,
                outcome: 'positive',
                nextAction: 'Send product catalog',
                assignedTo: 'Sales Team',
                status: 'completed'
            },
            {
                id: 'INT-002',
                customerId: 'CUST-002',
                customerName: 'Fatima Al-Zahra',
                type: 'email',
                subject: 'Follow-up on order',
                description: 'Sent follow-up email regarding recent order status',
                date: new Date('2024-01-14'),
                duration: 0,
                outcome: 'neutral',
                nextAction: 'Wait for response',
                assignedTo: 'Customer Service',
                status: 'pending'
            },
            {
                id: 'INT-003',
                leadId: 'LEAD-001',
                leadName: 'Sara Al-Mansouri',
                type: 'meeting',
                subject: 'Product demonstration',
                description: 'Scheduled product demo for bulk electronics',
                date: new Date('2024-01-12'),
                duration: 60,
                outcome: 'positive',
                nextAction: 'Prepare proposal',
                assignedTo: 'Sales Team',
                status: 'completed'
            }
        ];
        
        this.data.campaigns = [
            {
                id: 'CAMP-001',
                name: 'New Year Electronics Sale',
                type: 'email',
                status: 'active',
                startDate: new Date('2024-01-01'),
                endDate: new Date('2024-01-31'),
                targetAudience: 'electronics_customers',
                sent: 150,
                opened: 89,
                clicked: 23,
                converted: 5,
                budget: 500.00,
                spent: 250.00
            },
            {
                id: 'CAMP-002',
                name: 'Office Furniture Promotion',
                type: 'social',
                status: 'completed',
                startDate: new Date('2023-12-15'),
                endDate: new Date('2023-12-31'),
                targetAudience: 'office_customers',
                sent: 200,
                opened: 120,
                clicked: 45,
                converted: 12,
                budget: 300.00,
                spent: 300.00
            }
        ];
    },
    
    // Bind module events
    bindEvents() {
        const content = this.window.element.querySelector('.window-content');
        
        // Navigation clicks
        content.addEventListener('click', (e) => {
            if (e.target.classList.contains('nav-btn')) {
                this.switchView(e.target.dataset.view);
            }
            
            if (e.target.classList.contains('new-customer-btn')) {
                this.showNewCustomerModal();
            }
            
            if (e.target.classList.contains('new-lead-btn')) {
                this.showNewLeadModal();
            }
            
            if (e.target.classList.contains('new-interaction-btn')) {
                this.showNewInteractionModal();
            }
            
            if (e.target.classList.contains('edit-customer-btn')) {
                const customerId = e.target.dataset.customerId;
                this.editCustomer(customerId);
            }
            
            if (e.target.classList.contains('view-customer-btn')) {
                const customerId = e.target.dataset.customerId;
                this.viewCustomer(customerId);
            }
        });
        
        // Filter changes
        const filterSelects = content.querySelectorAll('.filter-select');
        filterSelects.forEach(select => {
            select.addEventListener('change', (e) => {
                this.applyFilters();
            });
        });
        
        // Search functionality
        const searchInput = content.querySelector('.crm-search');
        if (searchInput) {
            searchInput.addEventListener('input', Helpers.debounce((e) => {
                this.searchCustomers(e.target.value);
            }, 300));
        }
    },
    
    // Render module content
    render() {
        return `
            <div class="crm-module">
                <div class="window-toolbar">
                    <div class="window-toolbar-section">
                        <button class="toolbar-btn nav-btn ${this.state.currentView === 'dashboard' ? 'active' : ''}" data-view="dashboard">
                            <i class="fas fa-tachometer-alt"></i>
                            Dashboard
                        </button>
                        <button class="toolbar-btn nav-btn ${this.state.currentView === 'customers' ? 'active' : ''}" data-view="customers">
                            <i class="fas fa-users"></i>
                            Customers
                        </button>
                        <button class="toolbar-btn nav-btn ${this.state.currentView === 'leads' ? 'active' : ''}" data-view="leads">
                            <i class="fas fa-user-plus"></i>
                            Leads
                        </button>
                        <button class="toolbar-btn nav-btn ${this.state.currentView === 'interactions' ? 'active' : ''}" data-view="interactions">
                            <i class="fas fa-comments"></i>
                            Interactions
                        </button>
                        <button class="toolbar-btn nav-btn ${this.state.currentView === 'campaigns' ? 'active' : ''}" data-view="campaigns">
                            <i class="fas fa-bullhorn"></i>
                            Campaigns
                        </button>
                        <button class="toolbar-btn nav-btn ${this.state.currentView === 'analytics' ? 'active' : ''}" data-view="analytics">
                            <i class="fas fa-chart-bar"></i>
                            Analytics
                        </button>
                    </div>
                    <div class="window-toolbar-separator"></div>
                    <div class="window-toolbar-section">
                        <button class="toolbar-btn new-customer-btn">
                            <i class="fas fa-user-plus"></i>
                            New Customer
                        </button>
                        <button class="toolbar-btn new-lead-btn">
                            <i class="fas fa-user-friends"></i>
                            New Lead
                        </button>
                        <button class="toolbar-btn new-interaction-btn">
                            <i class="fas fa-comment"></i>
                            Log Interaction
                        </button>
                    </div>
                    <div class="window-toolbar-separator"></div>
                    <div class="window-toolbar-section">
                        <div class="search-input-container">
                            <i class="fas fa-search search-icon"></i>
                            <input type="text" class="form-input crm-search" placeholder="Search customers, leads...">
                        </div>
                    </div>
                </div>
                
                <div class="crm-content">
                    ${this.renderCurrentView()}
                </div>
                
                <div class="window-status-bar">
                    <div class="status-section">
                        <div class="status-item">
                            <div class="status-indicator"></div>
                            <span>CRM System Connected</span>
                        </div>
                        <div class="status-item">
                            <span>Last updated: ${new Date().toLocaleTimeString()}</span>
                        </div>
                    </div>
                    <div class="status-section">
                        <span>${this.data.customers.length} customers • ${this.data.leads.length} leads</span>
                    </div>
                </div>
            </div>
        `;
    },
    
    // Render current view based on state
    renderCurrentView() {
        switch (this.state.currentView) {
            case 'dashboard':
                return this.renderDashboard();
            case 'customers':
                return this.renderCustomers();
            case 'leads':
                return this.renderLeads();
            case 'interactions':
                return this.renderInteractions();
            case 'campaigns':
                return this.renderCampaigns();
            case 'analytics':
                return this.renderAnalytics();
            default:
                return this.renderDashboard();
        }
    },
    
    // Render dashboard view
    renderDashboard() {
        return `
            <div class="crm-dashboard">
                <div class="dashboard-header">
                    <h2>CRM Dashboard</h2>
                    <div class="dashboard-filters">
                        <select class="form-select filter-select" data-filter="dateRange">
                            <option value="week" ${this.state.filters.dateRange === 'week' ? 'selected' : ''}>This Week</option>
                            <option value="month" ${this.state.filters.dateRange === 'month' ? 'selected' : ''}>This Month</option>
                            <option value="quarter" ${this.state.filters.dateRange === 'quarter' ? 'selected' : ''}>This Quarter</option>
                            <option value="year" ${this.state.filters.dateRange === 'year' ? 'selected' : ''}>This Year</option>
                        </select>
                    </div>
                </div>
                
                <div class="dashboard-stats">
                    <div class="stat-card">
                        <div class="stat-icon">
                            <i class="fas fa-users"></i>
                        </div>
                        <div class="stat-info">
                            <div class="stat-value">${this.data.crmStats.totalCustomers}</div>
                            <div class="stat-label">Total Customers</div>
                            <div class="stat-change positive">+12.5% from last month</div>
                        </div>
                    </div>
                    
                    <div class="stat-card">
                        <div class="stat-icon">
                            <i class="fas fa-user-plus"></i>
                        </div>
                        <div class="stat-info">
                            <div class="stat-value">${this.data.crmStats.activeLeads}</div>
                            <div class="stat-label">Active Leads</div>
                            <div class="stat-change positive">+8.3% from last month</div>
                        </div>
                    </div>
                    
                    <div class="stat-card">
                        <div class="stat-icon">
                            <i class="fas fa-comments"></i>
                        </div>
                        <div class="stat-info">
                            <div class="stat-value">${this.data.crmStats.totalInteractions}</div>
                            <div class="stat-label">Total Interactions</div>
                            <div class="stat-change positive">+15.2% from last month</div>
                        </div>
                    </div>
                    
                    <div class="stat-card">
                        <div class="stat-icon">
                            <i class="fas fa-percentage"></i>
                        </div>
                        <div class="stat-info">
                            <div class="stat-value">${this.data.crmStats.conversionRate}%</div>
                            <div class="stat-label">Conversion Rate</div>
                            <div class="stat-change positive">+2.1% from last month</div>
                        </div>
                    </div>
                </div>
                
                <div class="dashboard-content">
                    <div class="dashboard-section">
                        <h3>Recent Customers</h3>
                        <div class="recent-customers">
                            ${this.data.customers.slice(0, 5).map(customer => `
                                <div class="customer-item">
                                    <div class="customer-avatar">
                                        <i class="fas fa-user"></i>
                                    </div>
                                    <div class="customer-info">
                                        <div class="customer-name">${customer.name}</div>
                                        <div class="customer-company">${customer.company}</div>
                                        <div class="customer-segment">${customer.segment}</div>
                                    </div>
                                    <div class="customer-value">${Helpers.number.formatCurrency(customer.totalSpent)}</div>
                                    <div class="customer-status">
                                        <span class="status-badge ${customer.status}">${customer.status}</span>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                    
                    <div class="dashboard-section">
                        <h3>Active Leads</h3>
                        <div class="active-leads">
                            ${this.data.leads.map(lead => `
                                <div class="lead-item">
                                    <div class="lead-info">
                                        <div class="lead-name">${lead.name}</div>
                                        <div class="lead-company">${lead.company}</div>
                                        <div class="lead-score">Score: ${lead.score}</div>
                                    </div>
                                    <div class="lead-value">${Helpers.number.formatCurrency(lead.estimatedValue)}</div>
                                    <div class="lead-status">
                                        <span class="status-badge ${lead.status}">${lead.status}</span>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                </div>
            </div>
        `;
    },
    
    // Render customers view
    renderCustomers() {
        const filteredCustomers = this.getFilteredCustomers();
        
        return `
            <div class="customers-view">
                <div class="view-header">
                    <h2>Customers</h2>
                    <div class="view-filters">
                        <select class="form-select filter-select" data-filter="status">
                            <option value="all">All Status</option>
                            <option value="active">Active</option>
                            <option value="inactive">Inactive</option>
                            <option value="vip">VIP</option>
                        </select>
                        <select class="form-select filter-select" data-filter="segment">
                            <option value="all">All Segments</option>
                            <option value="vip">VIP</option>
                            <option value="regular">Regular</option>
                            <option value="enterprise">Enterprise</option>
                        </select>
                    </div>
                </div>
                
                <div class="customers-grid">
                    ${filteredCustomers.map(customer => `
                        <div class="customer-card">
                            <div class="customer-header">
                                <div class="customer-avatar">
                                    <i class="fas fa-user"></i>
                                </div>
                                <div class="customer-status">
                                    <span class="status-badge ${customer.status}">${customer.status}</span>
                                </div>
                            </div>
                            
                            <div class="customer-info">
                                <h3>${customer.name}</h3>
                                <p class="customer-company">${customer.company}</p>
                                <p class="customer-position">${customer.position}</p>
                                <p class="customer-email">${customer.email}</p>
                                <p class="customer-phone">${customer.phone}</p>
                                <p class="customer-address">${customer.address}</p>
                            </div>
                            
                            <div class="customer-stats">
                                <div class="stat">
                                    <span class="stat-label">Orders</span>
                                    <span class="stat-value">${customer.totalOrders}</span>
                                </div>
                                <div class="stat">
                                    <span class="stat-label">Total Spent</span>
                                    <span class="stat-value">${Helpers.number.formatCurrency(customer.totalSpent)}</span>
                                </div>
                                <div class="stat">
                                    <span class="stat-label">Segment</span>
                                    <span class="stat-value">${customer.segment}</span>
                                </div>
                                <div class="stat">
                                    <span class="stat-label">Last Order</span>
                                    <span class="stat-value">${Helpers.date.format(customer.lastOrder, 'MM/DD/YYYY')}</span>
                                </div>
                            </div>
                            
                            <div class="customer-tags">
                                ${customer.tags.map(tag => `
                                    <span class="tag">${tag}</span>
                                `).join('')}
                            </div>
                            
                            <div class="customer-actions">
                                <button class="btn btn-sm btn-primary view-customer-btn" data-customer-id="${customer.id}">
                                    <i class="fas fa-eye"></i> View
                                </button>
                                <button class="btn btn-sm btn-outline edit-customer-btn" data-customer-id="${customer.id}">
                                    <i class="fas fa-edit"></i> Edit
                                </button>
                                <button class="btn btn-sm btn-outline" onclick="crmModule.createInteraction('${customer.id}')">
                                    <i class="fas fa-comment"></i> Log
                                </button>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    },
    
    // Render leads view
    renderLeads() {
        return `
            <div class="leads-view">
                <div class="view-header">
                    <h2>Leads</h2>
                    <div class="view-filters">
                        <select class="form-select filter-select" data-filter="status">
                            <option value="all">All Status</option>
                            <option value="prospect">Prospect</option>
                            <option value="qualified">Qualified</option>
                            <option value="converted">Converted</option>
                        </select>
                        <select class="form-select filter-select" data-filter="source">
                            <option value="all">All Sources</option>
                            <option value="website">Website</option>
                            <option value="referral">Referral</option>
                            <option value="social-media">Social Media</option>
                            <option value="trade-show">Trade Show</option>
                        </select>
                    </div>
                </div>
                
                <div class="leads-table-container">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Company</th>
                                <th>Contact</th>
                                <th>Score</th>
                                <th>Estimated Value</th>
                                <th>Expected Close</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${this.data.leads.map(lead => `
                                <tr>
                                    <td>
                                        <div class="lead-info">
                                            <strong>${lead.name}</strong>
                                            <small>${lead.position}</small>
                                        </div>
                                    </td>
                                    <td>${lead.company}</td>
                                    <td>
                                        <div class="contact-info">
                                            <div>${lead.email}</div>
                                            <div>${lead.phone}</div>
                                        </div>
                                    </td>
                                    <td>
                                        <div class="score-bar">
                                            <div class="score-fill" style="width: ${lead.score}%"></div>
                                            <span class="score-text">${lead.score}</span>
                                        </div>
                                    </td>
                                    <td>${Helpers.number.formatCurrency(lead.estimatedValue)}</td>
                                    <td>${Helpers.date.format(lead.expectedCloseDate, 'MM/DD/YYYY')}</td>
                                    <td>
                                        <span class="status-badge ${lead.status}">${lead.status}</span>
                                    </td>
                                    <td>
                                        <div class="action-buttons">
                                            <button class="btn btn-sm btn-ghost" onclick="crmModule.viewLead('${lead.id}')" title="View Lead">
                                                <i class="fas fa-eye"></i>
                                            </button>
                                            <button class="btn btn-sm btn-ghost" onclick="crmModule.editLead('${lead.id}')" title="Edit Lead">
                                                <i class="fas fa-edit"></i>
                                            </button>
                                            <button class="btn btn-sm btn-ghost" onclick="crmModule.convertLead('${lead.id}')" title="Convert to Customer">
                                                <i class="fas fa-user-check"></i>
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
    
    // Render interactions view
    renderInteractions() {
        return `
            <div class="interactions-view">
                <div class="view-header">
                    <h2>Customer Interactions</h2>
                    <div class="view-filters">
                        <select class="form-select filter-select" data-filter="type">
                            <option value="all">All Types</option>
                            <option value="call">Call</option>
                            <option value="email">Email</option>
                            <option value="meeting">Meeting</option>
                            <option value="chat">Chat</option>
                        </select>
                    </div>
                </div>
                
                <div class="interactions-list">
                    ${this.data.interactions.map(interaction => `
                        <div class="interaction-item">
                            <div class="interaction-icon ${interaction.type}">
                                <i class="fas fa-${this.getInteractionIcon(interaction.type)}"></i>
                            </div>
                            <div class="interaction-content">
                                <div class="interaction-header">
                                    <div class="interaction-subject">${interaction.subject}</div>
                                    <div class="interaction-date">${Helpers.date.format(interaction.date, 'MM/DD/YYYY HH:mm')}</div>
                                </div>
                                <div class="interaction-details">
                                    <div class="interaction-customer">
                                        ${interaction.customerName || interaction.leadName}
                                    </div>
                                    <div class="interaction-description">${interaction.description}</div>
                                    <div class="interaction-meta">
                                        <span class="interaction-type">${interaction.type}</span>
                                        <span class="interaction-duration">${interaction.duration} min</span>
                                        <span class="interaction-assigned">${interaction.assignedTo}</span>
                                    </div>
                                </div>
                                <div class="interaction-outcome">
                                    <span class="outcome-badge ${interaction.outcome}">${interaction.outcome}</span>
                                    <span class="next-action">Next: ${interaction.nextAction}</span>
                                </div>
                            </div>
                            <div class="interaction-actions">
                                <button class="btn btn-sm btn-ghost" onclick="crmModule.viewInteraction('${interaction.id}')" title="View Details">
                                    <i class="fas fa-eye"></i>
                                </button>
                                <button class="btn btn-sm btn-ghost" onclick="crmModule.editInteraction('${interaction.id}')" title="Edit">
                                    <i class="fas fa-edit"></i>
                                </button>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    },
    
    // Render campaigns view
    renderCampaigns() {
        return `
            <div class="campaigns-view">
                <div class="view-header">
                    <h2>Marketing Campaigns</h2>
                    <div class="view-actions">
                        <button class="btn btn-primary">
                            <i class="fas fa-plus"></i>
                            New Campaign
                        </button>
                    </div>
                </div>
                
                <div class="campaigns-grid">
                    ${this.data.campaigns.map(campaign => `
                        <div class="campaign-card">
                            <div class="campaign-header">
                                <div class="campaign-type">
                                    <i class="fas fa-${this.getCampaignIcon(campaign.type)}"></i>
                                    <span>${campaign.type}</span>
                                </div>
                                <div class="campaign-status">
                                    <span class="status-badge ${campaign.status}">${campaign.status}</span>
                                </div>
                            </div>
                            
                            <div class="campaign-info">
                                <h3>${campaign.name}</h3>
                                <div class="campaign-dates">
                                    <span>${Helpers.date.format(campaign.startDate, 'MM/DD/YYYY')} - ${Helpers.date.format(campaign.endDate, 'MM/DD/YYYY')}</span>
                                </div>
                                <div class="campaign-audience">
                                    Target: ${campaign.targetAudience.replace('_', ' ')}
                                </div>
                            </div>
                            
                            <div class="campaign-stats">
                                <div class="stat-row">
                                    <span class="stat-label">Sent</span>
                                    <span class="stat-value">${campaign.sent}</span>
                                </div>
                                <div class="stat-row">
                                    <span class="stat-label">Opened</span>
                                    <span class="stat-value">${campaign.opened} (${Helpers.number.percentage(campaign.opened, campaign.sent)}%)</span>
                                </div>
                                <div class="stat-row">
                                    <span class="stat-label">Clicked</span>
                                    <span class="stat-value">${campaign.clicked} (${Helpers.number.percentage(campaign.clicked, campaign.sent)}%)</span>
                                </div>
                                <div class="stat-row">
                                    <span class="stat-label">Converted</span>
                                    <span class="stat-value">${campaign.converted} (${Helpers.number.percentage(campaign.converted, campaign.sent)}%)</span>
                                </div>
                            </div>
                            
                            <div class="campaign-budget">
                                <div class="budget-info">
                                    <span>Budget: ${Helpers.number.formatCurrency(campaign.budget)}</span>
                                    <span>Spent: ${Helpers.number.formatCurrency(campaign.spent)}</span>
                                </div>
                                <div class="budget-bar">
                                    <div class="budget-fill" style="width: ${(campaign.spent / campaign.budget) * 100}%"></div>
                                </div>
                            </div>
                            
                            <div class="campaign-actions">
                                <button class="btn btn-sm btn-primary" onclick="crmModule.viewCampaign('${campaign.id}')">
                                    <i class="fas fa-eye"></i> View
                                </button>
                                <button class="btn btn-sm btn-outline" onclick="crmModule.editCampaign('${campaign.id}')">
                                    <i class="fas fa-edit"></i> Edit
                                </button>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    },
    
    // Render analytics view
    renderAnalytics() {
        return `
            <div class="analytics-view">
                <div class="view-header">
                    <h2>CRM Analytics</h2>
                    <div class="view-filters">
                        <select class="form-select filter-select" data-filter="dateRange">
                            <option value="month">Last 30 Days</option>
                            <option value="quarter">Last 3 Months</option>
                            <option value="year">Last Year</option>
                        </select>
                    </div>
                </div>
                
                <div class="analytics-content">
                    <div class="analytics-section">
                        <h3>Customer Acquisition</h3>
                        <div class="chart-container">
                            <div class="chart-placeholder">
                                <i class="fas fa-chart-line"></i>
                                <p>Customer acquisition chart would be displayed here</p>
                            </div>
                        </div>
                    </div>
                    
                    <div class="analytics-section">
                        <h3>Lead Conversion Funnel</h3>
                        <div class="funnel-container">
                            <div class="funnel-stage">
                                <div class="stage-name">Prospects</div>
                                <div class="stage-count">50</div>
                            </div>
                            <div class="funnel-stage">
                                <div class="stage-name">Qualified</div>
                                <div class="stage-count">25</div>
                            </div>
                            <div class="funnel-stage">
                                <div class="stage-name">Converted</div>
                                <div class="stage-count">12</div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="analytics-section">
                        <h3>Top Lead Sources</h3>
                        <div class="sources-list">
                            <div class="source-item">
                                <div class="source-name">Website</div>
                                <div class="source-count">45 leads</div>
                                <div class="source-conversion">24% conversion</div>
                            </div>
                            <div class="source-item">
                                <div class="source-name">Referral</div>
                                <div class="source-count">32 leads</div>
                                <div class="source-conversion">35% conversion</div>
                            </div>
                            <div class="source-item">
                                <div class="source-name">Social Media</div>
                                <div class="source-count">28 leads</div>
                                <div class="source-conversion">18% conversion</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    },
    
    // Get interaction icon
    getInteractionIcon(type) {
        const icons = {
            call: 'phone',
            email: 'envelope',
            meeting: 'users',
            chat: 'comments'
        };
        return icons[type] || 'comment';
    },
    
    // Get campaign icon
    getCampaignIcon(type) {
        const icons = {
            email: 'envelope',
            social: 'share-alt',
            sms: 'sms',
            direct: 'mail-bulk'
        };
        return icons[type] || 'bullhorn';
    },
    
    // Switch view
    switchView(view) {
        this.state.currentView = view;
        this.refreshView();
    },
    
    // Refresh current view
    refreshView() {
        const content = this.window.element.querySelector('.crm-content');
        content.innerHTML = this.renderCurrentView();
        this.bindEvents();
    },
    
    // Get filtered customers
    getFilteredCustomers() {
        let customers = [...this.data.customers];
        
        // Apply status filter
        if (this.state.filters.status !== 'all') {
            customers = customers.filter(customer => customer.status === this.state.filters.status);
        }
        
        // Apply segment filter
        if (this.state.filters.segment !== 'all') {
            customers = customers.filter(customer => customer.segment === this.state.filters.segment);
        }
        
        return customers;
    },
    
    // Apply filters
    applyFilters() {
        const content = this.window.element.querySelector('.window-content');
        const filterSelects = content.querySelectorAll('.filter-select');
        
        filterSelects.forEach(select => {
            const filter = select.dataset.filter;
            this.state.filters[filter] = select.value;
        });
        
        this.refreshView();
    },
    
    // Search customers
    searchCustomers(query) {
        console.log('Searching customers for:', query);
        this.refreshView();
    },
    
    // Update CRM statistics
    updateCRMStats() {
        this.data.crmStats.totalCustomers = this.data.customers.length;
        this.data.crmStats.activeLeads = this.data.leads.filter(lead => 
            lead.status === 'prospect' || lead.status === 'qualified'
        ).length;
        this.data.crmStats.totalInteractions = this.data.interactions.length;
        this.data.crmStats.conversionRate = this.data.leads.length > 0 
            ? Helpers.number.percentage(
                this.data.leads.filter(lead => lead.status === 'converted').length,
                this.data.leads.length
              )
            : 0;
        this.data.crmStats.averageLifetimeValue = this.data.customers.length > 0
            ? this.data.customers.reduce((sum, customer) => sum + customer.totalSpent, 0) / this.data.customers.length
            : 0;
    },
    
    // Show new customer modal
    showNewCustomerModal() {
        HoorERP.showNotification('New Customer modal would open here', 'info');
    },
    
    // Show new lead modal
    showNewLeadModal() {
        HoorERP.showNotification('New Lead modal would open here', 'info');
    },
    
    // Show new interaction modal
    showNewInteractionModal() {
        HoorERP.showNotification('New Interaction modal would open here', 'info');
    },
    
    // Edit customer
    editCustomer(customerId) {
        const customer = this.data.customers.find(c => c.id === customerId);
        if (customer) {
            HoorERP.showNotification(`Edit customer ${customerId} modal would open here`, 'info');
        }
    },
    
    // View customer
    viewCustomer(customerId) {
        const customer = this.data.customers.find(c => c.id === customerId);
        if (customer) {
            HoorERP.showNotification(`View customer ${customerId} modal would open here`, 'info');
        }
    },
    
    // Create interaction
    createInteraction(customerId) {
        HoorERP.showNotification(`Create interaction for customer ${customerId} modal would open here`, 'info');
    },
    
    // View lead
    viewLead(leadId) {
        HoorERP.showNotification(`View lead ${leadId} modal would open here`, 'info');
    },
    
    // Edit lead
    editLead(leadId) {
        HoorERP.showNotification(`Edit lead ${leadId} modal would open here`, 'info');
    },
    
    // Convert lead
    convertLead(leadId) {
        HoorERP.showNotification(`Convert lead ${leadId} to customer modal would open here`, 'info');
    },
    
    // View interaction
    viewInteraction(interactionId) {
        HoorERP.showNotification(`View interaction ${interactionId} modal would open here`, 'info');
    },
    
    // Edit interaction
    editInteraction(interactionId) {
        HoorERP.showNotification(`Edit interaction ${interactionId} modal would open here`, 'info');
    },
    
    // View campaign
    viewCampaign(campaignId) {
        HoorERP.showNotification(`View campaign ${campaignId} modal would open here`, 'info');
    },
    
    // Edit campaign
    editCampaign(campaignId) {
        HoorERP.showNotification(`Edit campaign ${campaignId} modal would open here`, 'info');
    }
};
