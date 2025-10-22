/**
 * HOOR ONE ERP - Sales Management Module
 * Handles sales orders, invoicing, customer management, and sales analytics
 */

window.salesModule = {
    title: 'Sales Management',
    icon: 'fas fa-chart-line',
    defaultWidth: 1200,
    defaultHeight: 800,
    
    // Module data
    data: {
        orders: [],
        customers: [],
        products: [],
        invoices: [],
        payments: [],
        salesStats: {
            totalSales: 0,
            totalOrders: 0,
            averageOrderValue: 0,
            topProducts: [],
            recentOrders: []
        }
    },
    
    // Module state
    state: {
        currentView: 'dashboard', // dashboard, orders, customers, invoices, analytics
        selectedOrder: null,
        selectedCustomer: null,
        filters: {
            dateRange: 'today',
            status: 'all',
            customer: 'all',
            product: 'all'
        },
        sortBy: 'date',
        sortOrder: 'desc'
    },
    
    // Initialize module
    init(window) {
        console.log('Initializing Sales Module');
        this.window = window;
        this.loadData();
        this.bindEvents();
        this.updateSalesStats();
    },
    
    // Load module data
    loadData() {
        // Sample data - in real app, this would come from API
        this.data.orders = [
            {
                id: 'SO-001',
                customerId: 'CUST-001',
                customerName: 'Ahmed Al-Rashid',
                date: new Date('2024-01-15'),
                status: 'completed',
                total: 1250.50,
                items: [
                    { productId: 'PROD-001', name: 'Laptop Dell XPS 13', qty: 1, price: 999.99 },
                    { productId: 'PROD-002', name: 'Wireless Mouse', qty: 2, price: 29.99 }
                ],
                paymentMethod: 'credit_card',
                notes: 'Customer requested express delivery'
            },
            {
                id: 'SO-002',
                customerId: 'CUST-002',
                customerName: 'Fatima Al-Zahra',
                date: new Date('2024-01-14'),
                status: 'pending',
                total: 450.75,
                items: [
                    { productId: 'PROD-003', name: 'Office Chair', qty: 1, price: 299.99 },
                    { productId: 'PROD-004', name: 'Desk Lamp', qty: 1, price: 150.76 }
                ],
                paymentMethod: 'cash',
                notes: 'Customer will pick up tomorrow'
            },
            {
                id: 'SO-003',
                customerId: 'CUST-003',
                customerName: 'Mohammed Al-Said',
                date: new Date('2024-01-13'),
                status: 'shipped',
                total: 2100.00,
                items: [
                    { productId: 'PROD-005', name: 'Standing Desk', qty: 1, price: 599.99 },
                    { productId: 'PROD-006', name: 'Monitor 27" 4K', qty: 2, price: 399.99 }
                ],
                paymentMethod: 'bank_transfer',
                notes: 'Bulk order for office setup'
            }
        ];
        
        this.data.customers = [
            {
                id: 'CUST-001',
                name: 'Ahmed Al-Rashid',
                email: 'ahmed@example.com',
                phone: '+968-9123-4567',
                address: 'Muscat, Oman',
                totalOrders: 5,
                totalSpent: 5250.50,
                lastOrder: new Date('2024-01-15'),
                status: 'active'
            },
            {
                id: 'CUST-002',
                name: 'Fatima Al-Zahra',
                email: 'fatima@example.com',
                phone: '+968-9234-5678',
                address: 'Salalah, Oman',
                totalOrders: 3,
                totalSpent: 1200.75,
                lastOrder: new Date('2024-01-14'),
                status: 'active'
            },
            {
                id: 'CUST-003',
                name: 'Mohammed Al-Said',
                email: 'mohammed@example.com',
                phone: '+968-9345-6789',
                address: 'Nizwa, Oman',
                totalOrders: 8,
                totalSpent: 8500.00,
                lastOrder: new Date('2024-01-13'),
                status: 'vip'
            }
        ];
        
        this.data.invoices = [
            {
                id: 'INV-001',
                orderId: 'SO-001',
                customerId: 'CUST-001',
                date: new Date('2024-01-15'),
                dueDate: new Date('2024-02-14'),
                amount: 1250.50,
                tax: 62.53,
                total: 1313.03,
                status: 'paid',
                paymentDate: new Date('2024-01-15')
            },
            {
                id: 'INV-002',
                orderId: 'SO-002',
                customerId: 'CUST-002',
                date: new Date('2024-01-14'),
                dueDate: new Date('2024-02-13'),
                amount: 450.75,
                tax: 22.54,
                total: 473.29,
                status: 'pending',
                paymentDate: null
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
            
            if (e.target.classList.contains('new-order-btn')) {
                this.showNewOrderModal();
            }
            
            if (e.target.classList.contains('new-customer-btn')) {
                this.showNewCustomerModal();
            }
            
            if (e.target.classList.contains('edit-order-btn')) {
                const orderId = e.target.dataset.orderId;
                this.editOrder(orderId);
            }
            
            if (e.target.classList.contains('delete-order-btn')) {
                const orderId = e.target.dataset.orderId;
                this.deleteOrder(orderId);
            }
            
            if (e.target.classList.contains('view-order-btn')) {
                const orderId = e.target.dataset.orderId;
                this.viewOrder(orderId);
            }
            
            if (e.target.classList.contains('create-invoice-btn')) {
                const orderId = e.target.dataset.orderId;
                this.createInvoice(orderId);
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
        const searchInput = content.querySelector('.sales-search');
        if (searchInput) {
            searchInput.addEventListener('input', Helpers.debounce((e) => {
                this.searchOrders(e.target.value);
            }, 300));
        }
    },
    
    // Render module content
    render() {
        return `
            <div class="sales-module">
                <div class="window-toolbar">
                    <div class="window-toolbar-section">
                        <button class="toolbar-btn nav-btn ${this.state.currentView === 'dashboard' ? 'active' : ''}" data-view="dashboard">
                            <i class="fas fa-tachometer-alt"></i>
                            Dashboard
                        </button>
                        <button class="toolbar-btn nav-btn ${this.state.currentView === 'orders' ? 'active' : ''}" data-view="orders">
                            <i class="fas fa-shopping-cart"></i>
                            Orders
                        </button>
                        <button class="toolbar-btn nav-btn ${this.state.currentView === 'customers' ? 'active' : ''}" data-view="customers">
                            <i class="fas fa-users"></i>
                            Customers
                        </button>
                        <button class="toolbar-btn nav-btn ${this.state.currentView === 'invoices' ? 'active' : ''}" data-view="invoices">
                            <i class="fas fa-file-invoice"></i>
                            Invoices
                        </button>
                        <button class="toolbar-btn nav-btn ${this.state.currentView === 'analytics' ? 'active' : ''}" data-view="analytics">
                            <i class="fas fa-chart-bar"></i>
                            Analytics
                        </button>
                    </div>
                    <div class="window-toolbar-separator"></div>
                    <div class="window-toolbar-section">
                        <button class="toolbar-btn new-order-btn">
                            <i class="fas fa-plus"></i>
                            New Order
                        </button>
                        <button class="toolbar-btn new-customer-btn">
                            <i class="fas fa-user-plus"></i>
                            New Customer
                        </button>
                    </div>
                    <div class="window-toolbar-separator"></div>
                    <div class="window-toolbar-section">
                        <div class="search-input-container">
                            <i class="fas fa-search search-icon"></i>
                            <input type="text" class="form-input sales-search" placeholder="Search orders, customers...">
                        </div>
                    </div>
                </div>
                
                <div class="sales-content">
                    ${this.renderCurrentView()}
                </div>
                
                <div class="window-status-bar">
                    <div class="status-section">
                        <div class="status-item">
                            <div class="status-indicator"></div>
                            <span>Sales System Connected</span>
                        </div>
                        <div class="status-item">
                            <span>Last updated: ${new Date().toLocaleTimeString()}</span>
                        </div>
                    </div>
                    <div class="status-section">
                        <span>${this.data.orders.length} orders • ${this.data.customers.length} customers</span>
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
            case 'orders':
                return this.renderOrders();
            case 'customers':
                return this.renderCustomers();
            case 'invoices':
                return this.renderInvoices();
            case 'analytics':
                return this.renderAnalytics();
            default:
                return this.renderDashboard();
        }
    },
    
    // Render dashboard view
    renderDashboard() {
        return `
            <div class="sales-dashboard">
                <div class="dashboard-header">
                    <h2>Sales Dashboard</h2>
                    <div class="dashboard-filters">
                        <select class="form-select filter-select" data-filter="dateRange">
                            <option value="today" ${this.state.filters.dateRange === 'today' ? 'selected' : ''}>Today</option>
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
                            <i class="fas fa-dollar-sign"></i>
                        </div>
                        <div class="stat-info">
                            <div class="stat-value">${Helpers.number.formatCurrency(this.data.salesStats.totalSales)}</div>
                            <div class="stat-label">Total Sales</div>
                            <div class="stat-change positive">+12.5% from last month</div>
                        </div>
                    </div>
                    
                    <div class="stat-card">
                        <div class="stat-icon">
                            <i class="fas fa-shopping-cart"></i>
                        </div>
                        <div class="stat-info">
                            <div class="stat-value">${this.data.salesStats.totalOrders}</div>
                            <div class="stat-label">Total Orders</div>
                            <div class="stat-change positive">+8.3% from last month</div>
                        </div>
                    </div>
                    
                    <div class="stat-card">
                        <div class="stat-icon">
                            <i class="fas fa-chart-line"></i>
                        </div>
                        <div class="stat-info">
                            <div class="stat-value">${Helpers.number.formatCurrency(this.data.salesStats.averageOrderValue)}</div>
                            <div class="stat-label">Average Order Value</div>
                            <div class="stat-change positive">+5.2% from last month</div>
                        </div>
                    </div>
                    
                    <div class="stat-card">
                        <div class="stat-icon">
                            <i class="fas fa-users"></i>
                        </div>
                        <div class="stat-info">
                            <div class="stat-value">${this.data.customers.length}</div>
                            <div class="stat-label">Active Customers</div>
                            <div class="stat-change positive">+15 new this month</div>
                        </div>
                    </div>
                </div>
                
                <div class="dashboard-content">
                    <div class="dashboard-section">
                        <h3>Recent Orders</h3>
                        <div class="recent-orders">
                            ${this.data.orders.slice(0, 5).map(order => `
                                <div class="order-item">
                                    <div class="order-info">
                                        <div class="order-id">${order.id}</div>
                                        <div class="order-customer">${order.customerName}</div>
                                        <div class="order-date">${Helpers.date.format(order.date, 'MM/DD/YYYY')}</div>
                                    </div>
                                    <div class="order-amount">${Helpers.number.formatCurrency(order.total)}</div>
                                    <div class="order-status">
                                        <span class="status-badge ${order.status}">${order.status}</span>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                    
                    <div class="dashboard-section">
                        <h3>Top Customers</h3>
                        <div class="top-customers">
                            ${this.data.customers.slice(0, 5).map(customer => `
                                <div class="customer-item">
                                    <div class="customer-info">
                                        <div class="customer-name">${customer.name}</div>
                                        <div class="customer-orders">${customer.totalOrders} orders</div>
                                    </div>
                                    <div class="customer-total">${Helpers.number.formatCurrency(customer.totalSpent)}</div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                </div>
            </div>
        `;
    },
    
    // Render orders view
    renderOrders() {
        const filteredOrders = this.getFilteredOrders();
        
        return `
            <div class="orders-view">
                <div class="view-header">
                    <h2>Sales Orders</h2>
                    <div class="view-filters">
                        <select class="form-select filter-select" data-filter="status">
                            <option value="all">All Status</option>
                            <option value="pending">Pending</option>
                            <option value="processing">Processing</option>
                            <option value="shipped">Shipped</option>
                            <option value="completed">Completed</option>
                            <option value="cancelled">Cancelled</option>
                        </select>
                        <select class="form-select filter-select" data-filter="customer">
                            <option value="all">All Customers</option>
                            ${this.data.customers.map(customer => `
                                <option value="${customer.id}">${customer.name}</option>
                            `).join('')}
                        </select>
                    </div>
                </div>
                
                <div class="orders-table-container">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Order ID</th>
                                <th>Customer</th>
                                <th>Date</th>
                                <th>Items</th>
                                <th>Total</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${filteredOrders.map(order => `
                                <tr>
                                    <td><code>${order.id}</code></td>
                                    <td>
                                        <div class="customer-info">
                                            <strong>${order.customerName}</strong>
                                            <small>${order.customerId}</small>
                                        </div>
                                    </td>
                                    <td>${Helpers.date.format(order.date, 'MM/DD/YYYY')}</td>
                                    <td>
                                        <div class="order-items">
                                            ${order.items.map(item => `
                                                <div class="item-row">
                                                    <span class="item-name">${item.name}</span>
                                                    <span class="item-qty">x${item.qty}</span>
                                                </div>
                                            `).join('')}
                                        </div>
                                    </td>
                                    <td>${Helpers.number.formatCurrency(order.total)}</td>
                                    <td>
                                        <span class="status-badge ${order.status}">${order.status}</span>
                                    </td>
                                    <td>
                                        <div class="action-buttons">
                                            <button class="btn btn-sm btn-ghost view-order-btn" data-order-id="${order.id}" title="View Order">
                                                <i class="fas fa-eye"></i>
                                            </button>
                                            <button class="btn btn-sm btn-ghost edit-order-btn" data-order-id="${order.id}" title="Edit Order">
                                                <i class="fas fa-edit"></i>
                                            </button>
                                            <button class="btn btn-sm btn-ghost create-invoice-btn" data-order-id="${order.id}" title="Create Invoice">
                                                <i class="fas fa-file-invoice"></i>
                                            </button>
                                            <button class="btn btn-sm btn-ghost delete-order-btn" data-order-id="${order.id}" title="Delete Order">
                                                <i class="fas fa-trash"></i>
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
    
    // Render customers view
    renderCustomers() {
        return `
            <div class="customers-view">
                <div class="view-header">
                    <h2>Customers</h2>
                    <div class="view-actions">
                        <button class="btn btn-primary new-customer-btn">
                            <i class="fas fa-user-plus"></i>
                            Add Customer
                        </button>
                    </div>
                </div>
                
                <div class="customers-grid">
                    ${this.data.customers.map(customer => `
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
                                    <span class="stat-label">Last Order</span>
                                    <span class="stat-value">${Helpers.date.format(customer.lastOrder, 'MM/DD/YYYY')}</span>
                                </div>
                            </div>
                            
                            <div class="customer-actions">
                                <button class="btn btn-sm btn-primary" onclick="salesModule.viewCustomer('${customer.id}')">
                                    <i class="fas fa-eye"></i> View
                                </button>
                                <button class="btn btn-sm btn-outline" onclick="salesModule.editCustomer('${customer.id}')">
                                    <i class="fas fa-edit"></i> Edit
                                </button>
                                <button class="btn btn-sm btn-outline" onclick="salesModule.createOrderForCustomer('${customer.id}')">
                                    <i class="fas fa-plus"></i> New Order
                                </button>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    },
    
    // Render invoices view
    renderInvoices() {
        return `
            <div class="invoices-view">
                <div class="view-header">
                    <h2>Invoices</h2>
                    <div class="view-filters">
                        <select class="form-select filter-select" data-filter="status">
                            <option value="all">All Status</option>
                            <option value="pending">Pending</option>
                            <option value="paid">Paid</option>
                            <option value="overdue">Overdue</option>
                        </select>
                    </div>
                </div>
                
                <div class="invoices-table-container">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Invoice ID</th>
                                <th>Order ID</th>
                                <th>Customer</th>
                                <th>Date</th>
                                <th>Due Date</th>
                                <th>Amount</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${this.data.invoices.map(invoice => `
                                <tr>
                                    <td><code>${invoice.id}</code></td>
                                    <td><code>${invoice.orderId}</code></td>
                                    <td>${this.getCustomerName(invoice.customerId)}</td>
                                    <td>${Helpers.date.format(invoice.date, 'MM/DD/YYYY')}</td>
                                    <td>${Helpers.date.format(invoice.dueDate, 'MM/DD/YYYY')}</td>
                                    <td>${Helpers.number.formatCurrency(invoice.total)}</td>
                                    <td>
                                        <span class="status-badge ${invoice.status}">${invoice.status}</span>
                                    </td>
                                    <td>
                                        <div class="action-buttons">
                                            <button class="btn btn-sm btn-ghost" onclick="salesModule.viewInvoice('${invoice.id}')" title="View Invoice">
                                                <i class="fas fa-eye"></i>
                                            </button>
                                            <button class="btn btn-sm btn-ghost" onclick="salesModule.printInvoice('${invoice.id}')" title="Print Invoice">
                                                <i class="fas fa-print"></i>
                                            </button>
                                            <button class="btn btn-sm btn-ghost" onclick="salesModule.sendInvoice('${invoice.id}')" title="Send Invoice">
                                                <i class="fas fa-envelope"></i>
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
    
    // Render analytics view
    renderAnalytics() {
        return `
            <div class="analytics-view">
                <div class="view-header">
                    <h2>Sales Analytics</h2>
                    <div class="view-filters">
                        <select class="form-select filter-select" data-filter="dateRange">
                            <option value="week">Last 7 Days</option>
                            <option value="month">Last 30 Days</option>
                            <option value="quarter">Last 3 Months</option>
                            <option value="year">Last Year</option>
                        </select>
                    </div>
                </div>
                
                <div class="analytics-content">
                    <div class="analytics-section">
                        <h3>Sales Trend</h3>
                        <div class="chart-container">
                            <div class="chart-placeholder">
                                <i class="fas fa-chart-line"></i>
                                <p>Sales trend chart would be displayed here</p>
                            </div>
                        </div>
                    </div>
                    
                    <div class="analytics-section">
                        <h3>Top Products</h3>
                        <div class="top-products">
                            <div class="product-item">
                                <div class="product-name">Laptop Dell XPS 13</div>
                                <div class="product-sales">15 units sold</div>
                                <div class="product-revenue">$14,999.85</div>
                            </div>
                            <div class="product-item">
                                <div class="product-name">Office Chair Ergonomic</div>
                                <div class="product-sales">12 units sold</div>
                                <div class="product-revenue">$3,599.88</div>
                            </div>
                            <div class="product-item">
                                <div class="product-name">Wireless Mouse Logitech</div>
                                <div class="product-sales">25 units sold</div>
                                <div class="product-revenue">$749.75</div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="analytics-section">
                        <h3>Customer Segments</h3>
                        <div class="customer-segments">
                            <div class="segment-item">
                                <div class="segment-name">VIP Customers</div>
                                <div class="segment-count">5 customers</div>
                                <div class="segment-revenue">$25,000</div>
                            </div>
                            <div class="segment-item">
                                <div class="segment-name">Regular Customers</div>
                                <div class="segment-count">45 customers</div>
                                <div class="segment-revenue">$15,000</div>
                            </div>
                            <div class="segment-item">
                                <div class="segment-name">New Customers</div>
                                <div class="segment-count">12 customers</div>
                                <div class="segment-revenue">$3,500</div>
                            </div>
                        </div>
                    </div>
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
        const content = this.window.element.querySelector('.sales-content');
        content.innerHTML = this.renderCurrentView();
        this.bindEvents();
    },
    
    // Get filtered orders
    getFilteredOrders() {
        let orders = [...this.data.orders];
        
        // Apply status filter
        if (this.state.filters.status !== 'all') {
            orders = orders.filter(order => order.status === this.state.filters.status);
        }
        
        // Apply customer filter
        if (this.state.filters.customer !== 'all') {
            orders = orders.filter(order => order.customerId === this.state.filters.customer);
        }
        
        // Apply date range filter
        const now = new Date();
        const filterDate = new Date();
        
        switch (this.state.filters.dateRange) {
            case 'today':
                filterDate.setHours(0, 0, 0, 0);
                orders = orders.filter(order => order.date >= filterDate);
                break;
            case 'week':
                filterDate.setDate(now.getDate() - 7);
                orders = orders.filter(order => order.date >= filterDate);
                break;
            case 'month':
                filterDate.setMonth(now.getMonth() - 1);
                orders = orders.filter(order => order.date >= filterDate);
                break;
        }
        
        return orders;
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
    
    // Search orders
    searchOrders(query) {
        // Implementation for searching orders
        console.log('Searching orders for:', query);
        this.refreshView();
    },
    
    // Update sales statistics
    updateSalesStats() {
        this.data.salesStats.totalSales = this.data.orders.reduce((sum, order) => sum + order.total, 0);
        this.data.salesStats.totalOrders = this.data.orders.length;
        this.data.salesStats.averageOrderValue = this.data.salesStats.totalOrders > 0 
            ? this.data.salesStats.totalSales / this.data.salesStats.totalOrders 
            : 0;
        this.data.salesStats.recentOrders = this.data.orders
            .sort((a, b) => b.date - a.date)
            .slice(0, 5);
    },
    
    // Get customer name by ID
    getCustomerName(customerId) {
        const customer = this.data.customers.find(c => c.id === customerId);
        return customer ? customer.name : 'Unknown Customer';
    },
    
    // Show new order modal
    showNewOrderModal() {
        HoorERP.showNotification('New Order modal would open here', 'info');
    },
    
    // Show new customer modal
    showNewCustomerModal() {
        HoorERP.showNotification('New Customer modal would open here', 'info');
    },
    
    // Edit order
    editOrder(orderId) {
        const order = this.data.orders.find(o => o.id === orderId);
        if (order) {
            HoorERP.showNotification(`Edit order ${orderId} modal would open here`, 'info');
        }
    },
    
    // Delete order
    deleteOrder(orderId) {
        if (confirm(`Are you sure you want to delete order ${orderId}?`)) {
            this.data.orders = this.data.orders.filter(o => o.id !== orderId);
            this.updateSalesStats();
            this.refreshView();
            HoorERP.showNotification(`Order ${orderId} deleted successfully`, 'success');
        }
    },
    
    // View order
    viewOrder(orderId) {
        const order = this.data.orders.find(o => o.id === orderId);
        if (order) {
            HoorERP.showNotification(`View order ${orderId} modal would open here`, 'info');
        }
    },
    
    // Create invoice
    createInvoice(orderId) {
        const order = this.data.orders.find(o => o.id === orderId);
        if (order) {
            HoorERP.showNotification(`Create invoice for order ${orderId} modal would open here`, 'info');
        }
    },
    
    // View customer
    viewCustomer(customerId) {
        HoorERP.showNotification(`View customer ${customerId} modal would open here`, 'info');
    },
    
    // Edit customer
    editCustomer(customerId) {
        HoorERP.showNotification(`Edit customer ${customerId} modal would open here`, 'info');
    },
    
    // Create order for customer
    createOrderForCustomer(customerId) {
        HoorERP.showNotification(`Create order for customer ${customerId} modal would open here`, 'info');
    },
    
    // View invoice
    viewInvoice(invoiceId) {
        HoorERP.showNotification(`View invoice ${invoiceId} modal would open here`, 'info');
    },
    
    // Print invoice
    printInvoice(invoiceId) {
        HoorERP.showNotification(`Print invoice ${invoiceId}`, 'info');
    },
    
    // Send invoice
    sendInvoice(invoiceId) {
        HoorERP.showNotification(`Send invoice ${invoiceId} modal would open here`, 'info');
    }
};
