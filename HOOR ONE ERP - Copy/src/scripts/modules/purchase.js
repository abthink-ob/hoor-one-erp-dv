/**
 * HOOR ONE ERP - Purchase Management Module
 * Handles purchase orders, supplier management, receiving, and procurement
 */

window.purchaseModule = {
    title: 'Purchase Management',
    icon: 'fas fa-shopping-cart',
    defaultWidth: 1200,
    defaultHeight: 800,
    
    // Module data
    data: {
        purchaseOrders: [],
        suppliers: [],
        products: [],
        receipts: [],
        invoices: [],
        purchaseStats: {
            totalPurchases: 0,
            totalOrders: 0,
            averageOrderValue: 0,
            topSuppliers: [],
            pendingOrders: 0
        }
    },
    
    // Module state
    state: {
        currentView: 'workflow', // workflow, dashboard, orders, suppliers, receiving, analytics
        selectedOrder: null,
        selectedSupplier: null,
        selectedWorkflow: null,
        filters: {
            dateRange: 'month',
            status: 'all',
            supplier: 'all',
            category: 'all'
        },
        sortBy: 'date',
        sortOrder: 'desc'
    },
    
    // Initialize module
    init(window) {
        console.log('Initializing Purchase Module');
        this.window = window;
        this.loadData();
        this.bindEvents();
        this.updatePurchaseStats();
    },
    
    // Load module data
    loadData() {
        // Sample data - in real app, this would come from API
        this.data.purchaseOrders = [
            {
                id: 'PO-001',
                supplierId: 'SUP-001',
                supplierName: 'Tech Solutions LLC',
                date: new Date('2024-01-15'),
                expectedDate: new Date('2024-01-25'),
                status: 'pending',
                total: 2500.00,
                items: [
                    { productId: 'PROD-001', name: 'Laptop Dell XPS 13', qty: 5, price: 999.99, received: 0 },
                    { productId: 'PROD-002', name: 'Wireless Mouse', qty: 10, price: 29.99, received: 0 }
                ],
                notes: 'Urgent order for new office setup',
                createdBy: 'Ahmed Al-Rashid'
            },
            {
                id: 'PO-002',
                supplierId: 'SUP-002',
                supplierName: 'Office Furniture Pro',
                date: new Date('2024-01-14'),
                expectedDate: new Date('2024-01-20'),
                status: 'partial',
                total: 1800.00,
                items: [
                    { productId: 'PROD-003', name: 'Office Chair', qty: 8, price: 299.99, received: 5 },
                    { productId: 'PROD-004', name: 'Desk Lamp', qty: 12, price: 150.76, received: 12 }
                ],
                notes: 'Partial delivery received',
                createdBy: 'Fatima Al-Zahra'
            },
            {
                id: 'PO-003',
                supplierId: 'SUP-003',
                supplierName: 'Electronics Wholesale',
                date: new Date('2024-01-13'),
                expectedDate: new Date('2024-01-18'),
                status: 'completed',
                total: 3200.00,
                items: [
                    { productId: 'PROD-005', name: 'Standing Desk', qty: 3, price: 599.99, received: 3 },
                    { productId: 'PROD-006', name: 'Monitor 27" 4K', qty: 6, price: 399.99, received: 6 }
                ],
                notes: 'All items received and verified',
                createdBy: 'Mohammed Al-Said'
            }
        ];
        
        this.data.suppliers = [
            {
                id: 'SUP-001',
                name: 'Tech Solutions LLC',
                contactPerson: 'John Smith',
                email: 'john@techsolutions.com',
                phone: '+968-9123-4567',
                address: 'Muscat, Oman',
                category: 'Electronics',
                rating: 4.8,
                totalOrders: 25,
                totalValue: 125000.00,
                lastOrder: new Date('2024-01-15'),
                status: 'active',
                paymentTerms: 'Net 30',
                taxId: 'TAX-001-2024'
            },
            {
                id: 'SUP-002',
                name: 'Office Furniture Pro',
                contactPerson: 'Sarah Johnson',
                email: 'sarah@officefurniture.com',
                phone: '+968-9234-5678',
                address: 'Salalah, Oman',
                category: 'Furniture',
                rating: 4.5,
                totalOrders: 18,
                totalValue: 85000.00,
                lastOrder: new Date('2024-01-14'),
                status: 'active',
                paymentTerms: 'Net 15',
                taxId: 'TAX-002-2024'
            },
            {
                id: 'SUP-003',
                name: 'Electronics Wholesale',
                contactPerson: 'Mike Wilson',
                email: 'mike@electronicswholesale.com',
                phone: '+968-9345-6789',
                address: 'Nizwa, Oman',
                category: 'Electronics',
                rating: 4.9,
                totalOrders: 32,
                totalValue: 180000.00,
                lastOrder: new Date('2024-01-13'),
                status: 'preferred',
                paymentTerms: 'Net 45',
                taxId: 'TAX-003-2024'
            }
        ];
        
        this.data.receipts = [
            {
                id: 'REC-001',
                purchaseOrderId: 'PO-002',
                supplierId: 'SUP-002',
                date: new Date('2024-01-16'),
                receivedBy: 'Ahmed Al-Rashid',
                items: [
                    { productId: 'PROD-003', name: 'Office Chair', qty: 5, condition: 'good' },
                    { productId: 'PROD-004', name: 'Desk Lamp', qty: 12, condition: 'good' }
                ],
                notes: 'Partial delivery as expected',
                status: 'completed'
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
                this.loadPurchaseOrderForm();
            }

            if (e.target.classList.contains('new-supplier-btn')) {
                this.showNewSupplierModal();
            }

            // Dropdown toggle
            if (e.target.classList.contains('dropdown-toggle')) {
                this.toggleDropdown(e.target);
            }

            if (e.target.classList.contains('receive-order-btn')) {
                const orderId = e.target.dataset.orderId;
                this.receiveOrder(orderId);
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

            if (e.target.classList.contains('approve-order-btn')) {
                const orderId = e.target.dataset.orderId;
                this.approveOrder(orderId);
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
        const searchInput = content.querySelector('.purchase-search');
        if (searchInput) {
            searchInput.addEventListener('input', Helpers.debounce((e) => {
                this.searchOrders(e.target.value);
            }, 300));
        }
    },
    
    // Render module content
    render() {
        return `
            <div class="purchase-module">
                <div class="window-toolbar">
                    <!-- Navigation Tabs -->
                    <div class="window-toolbar-section">
                        <button class="toolbar-btn nav-btn ${this.state.currentView === 'workflow' ? 'active' : ''}" data-view="workflow">
                            <i class="fas fa-project-diagram"></i>
                            Workflow
                        </button>
                        <button class="toolbar-btn nav-btn ${this.state.currentView === 'dashboard' ? 'active' : ''}" data-view="dashboard">
                            <i class="fas fa-tachometer-alt"></i>
                            Dashboard
                        </button>
                        <button class="toolbar-btn nav-btn ${this.state.currentView === 'orders' ? 'active' : ''}" data-view="orders">
                            <i class="fas fa-shopping-cart"></i>
                            Purchase Orders
                        </button>
                        <button class="toolbar-btn nav-btn ${this.state.currentView === 'suppliers' ? 'active' : ''}" data-view="suppliers">
                            <i class="fas fa-truck"></i>
                            Suppliers
                        </button>
                        <button class="toolbar-btn nav-btn ${this.state.currentView === 'receiving' ? 'active' : ''}" data-view="receiving">
                            <i class="fas fa-box-open"></i>
                            Receiving
                        </button>
                        <button class="toolbar-btn nav-btn ${this.state.currentView === 'analytics' ? 'active' : ''}" data-view="analytics">
                            <i class="fas fa-chart-bar"></i>
                            Analytics
                        </button>
                    </div>
                    
                    <div class="window-toolbar-separator"></div>
                    
                    <!-- Purchase Workflow Actions -->
                    <div class="window-toolbar-section">
                        <div class="dropdown">
                            <button class="toolbar-btn dropdown-toggle" data-bs-toggle="dropdown">
                                <i class="fas fa-plus"></i>
                                New Document
                                <i class="fas fa-chevron-down"></i>
                            </button>
                            <div class="dropdown-menu">
                                <button class="dropdown-item" onclick="purchaseModule.loadPurchaseRequestForm()">
                                    <i class="fas fa-clipboard-list"></i>
                                    Purchase Request
                                </button>
                                <button class="dropdown-item new-order-btn">
                                    <i class="fas fa-shopping-cart"></i>
                                    Purchase Order
                                </button>
                                <button class="dropdown-item" onclick="purchaseModule.loadGRNForm()">
                                    <i class="fas fa-box-open"></i>
                                    Goods Received Note
                                </button>
                                <button class="dropdown-item" onclick="purchaseModule.loadPurchaseEntryForm()">
                                    <i class="fas fa-book"></i>
                                    Purchase Entry
                                </button>
                                <button class="dropdown-item" onclick="purchaseModule.loadPurchaseReturnForm()">
                                    <i class="fas fa-undo"></i>
                                    Purchase Return
                                </button>
                            </div>
                        </div>
                        
                        <button class="toolbar-btn new-supplier-btn">
                            <i class="fas fa-truck"></i>
                            New Supplier
                        </button>
                    </div>
                    
                    <div class="window-toolbar-separator"></div>
                    
                    <!-- Search -->
                    <div class="window-toolbar-section">
                        <div class="search-input-container">
                            <i class="fas fa-search search-icon"></i>
                            <input type="text" class="form-input purchase-search" placeholder="Search orders, suppliers...">
                        </div>
                    </div>
                </div>
                
                <div class="purchase-content">
                    ${this.renderCurrentView()}
                </div>
                
                <div class="window-status-bar">
                    <div class="status-section">
                        <div class="status-item">
                            <div class="status-indicator"></div>
                            <span>Purchase System Connected</span>
                        </div>
                        <div class="status-item">
                            <span>Last updated: ${new Date().toLocaleTimeString()}</span>
                        </div>
                    </div>
                    <div class="status-section">
                        <span>${this.data.purchaseOrders.length} orders • ${this.data.suppliers.length} suppliers</span>
                    </div>
                </div>
            </div>
        `;
    },
    
    // Render current view based on state
    renderCurrentView() {
        switch (this.state.currentView) {
            case 'workflow':
                return this.renderWorkflow();
            case 'dashboard':
                return this.renderDashboard();
            case 'orders':
                return this.renderOrders();
            case 'suppliers':
                return this.renderSuppliers();
            case 'receiving':
                return this.renderReceiving();
            case 'analytics':
                return this.renderAnalytics();
            default:
                return this.renderWorkflow();
        }
    },

    // Render workflow view
    renderWorkflow() {
        return `
            <div class="purchase-workflow">
                <div class="workflow-header">
                    <h2>Purchase Workflow Management</h2>
                    <div class="workflow-stats">
                        <div class="stat-item">
                            <span class="stat-label">Active Workflows</span>
                            <span class="stat-value">${this.data.purchaseOrders.length}</span>
                        </div>
                        <div class="stat-item">
                            <span class="stat-label">Pending Approvals</span>
                            <span class="stat-value">${this.data.purchaseOrders.filter(o => o.status === 'pending').length}</span>
                        </div>
                        <div class="stat-item">
                            <span class="stat-label">Awaiting Delivery</span>
                            <span class="stat-value">${this.data.purchaseOrders.filter(o => o.status === 'approved').length}</span>
                        </div>
                    </div>
                </div>

                <div class="workflow-diagram">
                    <div class="workflow-steps">
                        <div class="workflow-step">
                            <div class="step-icon">
                                <i class="fas fa-clipboard-list"></i>
                            </div>
                            <div class="step-title">Purchase Request</div>
                            <div class="step-description">Initiate purchase requirement</div>
                            <button class="btn btn-primary btn-sm" onclick="purchaseModule.loadPurchaseRequestForm()">
                                <i class="fas fa-plus"></i> Create PR
                            </button>
                        </div>

                        <div class="workflow-arrow">
                            <i class="fas fa-arrow-right"></i>
                        </div>

                        <div class="workflow-step">
                            <div class="step-icon">
                                <i class="fas fa-shopping-cart"></i>
                            </div>
                            <div class="step-title">Purchase Order</div>
                            <div class="step-description">Create formal purchase order</div>
                            <button class="btn btn-primary btn-sm" onclick="purchaseModule.loadPurchaseOrderForm()">
                                <i class="fas fa-plus"></i> Create PO
                            </button>
                        </div>

                        <div class="workflow-arrow">
                            <i class="fas fa-arrow-right"></i>
                        </div>

                        <div class="workflow-step">
                            <div class="step-icon">
                                <i class="fas fa-check-circle"></i>
                            </div>
                            <div class="step-title">Approval</div>
                            <div class="step-description">Get management approval</div>
                            <div class="step-count">${this.data.purchaseOrders.filter(o => o.status === 'pending').length} pending</div>
                        </div>

                        <div class="workflow-arrow">
                            <i class="fas fa-arrow-right"></i>
                        </div>

                        <div class="workflow-step">
                            <div class="step-icon">
                                <i class="fas fa-truck"></i>
                            </div>
                            <div class="step-title">Goods Receipt</div>
                            <div class="step-description">Receive and inspect goods</div>
                            <button class="btn btn-success btn-sm" onclick="purchaseModule.loadGRNForm()">
                                <i class="fas fa-box-open"></i> Receive Goods
                            </button>
                        </div>

                        <div class="workflow-arrow">
                            <i class="fas fa-arrow-right"></i>
                        </div>

                        <div class="workflow-step">
                            <div class="step-icon">
                                <i class="fas fa-receipt"></i>
                            </div>
                            <div class="step-title">Invoice & Payment</div>
                            <div class="step-description">Process vendor invoice</div>
                            <button class="btn btn-info btn-sm" onclick="purchaseModule.loadPurchaseEntryForm()">
                                <i class="fas fa-book"></i> Process Invoice
                            </button>
                        </div>
                    </div>
                </div>

                <div class="workflow-content">
                    <div class="workflow-section">
                        <h3>Active Purchase Orders</h3>
                        <div class="active-orders">
                            ${this.data.purchaseOrders.map(order => `
                                <div class="workflow-card ${order.status}">
                                    <div class="card-header">
                                        <div class="card-title">
                                            <code>${order.id}</code>
                                            <span class="status-badge ${order.status}">${order.status}</span>
                                        </div>
                                        <div class="card-date">${Helpers.date.format(order.date, 'MM/DD/YYYY')}</div>
                                    </div>
                                    <div class="card-body">
                                        <div class="supplier-info">${order.supplierName}</div>
                                        <div class="order-total">${Helpers.number.formatCurrency(order.total)}</div>
                                        <div class="order-items-count">${order.items.length} items</div>
                                    </div>
                                    <div class="card-actions">
                                        <button class="btn btn-sm btn-ghost" onclick="purchaseModule.viewOrder('${order.id}')">
                                            <i class="fas fa-eye"></i> View
                                        </button>
                                        ${order.status === 'pending' ? `
                                            <button class="btn btn-sm btn-success" onclick="purchaseModule.approveOrder('${order.id}')">
                                                <i class="fas fa-check"></i> Approve
                                            </button>
                                        ` : ''}
                                        ${order.status === 'approved' ? `
                                            <button class="btn btn-sm btn-primary" onclick="purchaseModule.receiveOrder('${order.id}')">
                                                <i class="fas fa-box-open"></i> Receive
                                            </button>
                                        ` : ''}
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    </div>

                    <div class="workflow-section">
                        <h3>Recent Activities</h3>
                        <div class="activity-feed">
                            ${this.data.purchaseOrders.slice(0, 5).map(order => `
                                <div class="activity-item">
                                    <div class="activity-icon">
                                        <i class="fas fa-shopping-cart"></i>
                                    </div>
                                    <div class="activity-content">
                                        <div class="activity-title">Purchase Order ${order.id} created</div>
                                        <div class="activity-meta">${order.supplierName} • ${Helpers.date.format(order.date, 'MM/DD/YYYY')}</div>
                                    </div>
                                </div>
                            `).join('')}
                            ${this.data.receipts.slice(0, 3).map(receipt => `
                                <div class="activity-item">
                                    <div class="activity-icon success">
                                        <i class="fas fa-box-open"></i>
                                    </div>
                                    <div class="activity-content">
                                        <div class="activity-title">Goods received for ${receipt.purchaseOrderId}</div>
                                        <div class="activity-meta">${Helpers.date.format(receipt.date, 'MM/DD/YYYY')}</div>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                </div>
            </div>
        `;
    },

    // Render dashboard view
    renderDashboard() {
        return `
            <div class="purchase-dashboard">
                <div class="dashboard-header">
                    <h2>Purchase Dashboard</h2>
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
                            <i class="fas fa-dollar-sign"></i>
                        </div>
                        <div class="stat-info">
                            <div class="stat-value">${Helpers.number.formatCurrency(this.data.purchaseStats.totalPurchases)}</div>
                            <div class="stat-label">Total Purchases</div>
                            <div class="stat-change positive">+8.2% from last month</div>
                        </div>
                    </div>
                    
                    <div class="stat-card">
                        <div class="stat-icon">
                            <i class="fas fa-shopping-cart"></i>
                        </div>
                        <div class="stat-info">
                            <div class="stat-value">${this.data.purchaseStats.totalOrders}</div>
                            <div class="stat-label">Total Orders</div>
                            <div class="stat-change positive">+12.5% from last month</div>
                        </div>
                    </div>
                    
                    <div class="stat-card">
                        <div class="stat-icon">
                            <i class="fas fa-chart-line"></i>
                        </div>
                        <div class="stat-info">
                            <div class="stat-value">${Helpers.number.formatCurrency(this.data.purchaseStats.averageOrderValue)}</div>
                            <div class="stat-label">Average Order Value</div>
                            <div class="stat-change positive">+3.7% from last month</div>
                        </div>
                    </div>
                    
                    <div class="stat-card">
                        <div class="stat-icon warning">
                            <i class="fas fa-clock"></i>
                        </div>
                        <div class="stat-info">
                            <div class="stat-value">${this.data.purchaseStats.pendingOrders}</div>
                            <div class="stat-label">Pending Orders</div>
                            <div class="stat-change">Requires attention</div>
                        </div>
                    </div>
                </div>
                
                <div class="dashboard-content">
                    <div class="dashboard-section">
                        <h3>Recent Purchase Orders</h3>
                        <div class="recent-orders">
                            ${this.data.purchaseOrders.slice(0, 5).map(order => `
                                <div class="order-item">
                                    <div class="order-info">
                                        <div class="order-id">${order.id}</div>
                                        <div class="order-supplier">${order.supplierName}</div>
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
                        <h3>Top Suppliers</h3>
                        <div class="top-suppliers">
                            ${this.data.suppliers.slice(0, 5).map(supplier => `
                                <div class="supplier-item">
                                    <div class="supplier-info">
                                        <div class="supplier-name">${supplier.name}</div>
                                        <div class="supplier-orders">${supplier.totalOrders} orders</div>
                                    </div>
                                    <div class="supplier-total">${Helpers.number.formatCurrency(supplier.totalValue)}</div>
                                    <div class="supplier-rating">
                                        <i class="fas fa-star"></i>
                                        <span>${supplier.rating}</span>
                                    </div>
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
                    <h2>Purchase Orders</h2>
                    <div class="view-filters">
                        <select class="form-select filter-select" data-filter="status">
                            <option value="all">All Status</option>
                            <option value="pending">Pending</option>
                            <option value="approved">Approved</option>
                            <option value="partial">Partial</option>
                            <option value="completed">Completed</option>
                            <option value="cancelled">Cancelled</option>
                        </select>
                        <select class="form-select filter-select" data-filter="supplier">
                            <option value="all">All Suppliers</option>
                            ${this.data.suppliers.map(supplier => `
                                <option value="${supplier.id}">${supplier.name}</option>
                            `).join('')}
                        </select>
                    </div>
                </div>
                
                <div class="orders-table-container">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Order ID</th>
                                <th>Supplier</th>
                                <th>Date</th>
                                <th>Expected</th>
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
                                        <div class="supplier-info">
                                            <strong>${order.supplierName}</strong>
                                            <small>${order.supplierId}</small>
                                        </div>
                                    </td>
                                    <td>${Helpers.date.format(order.date, 'MM/DD/YYYY')}</td>
                                    <td>${Helpers.date.format(order.expectedDate, 'MM/DD/YYYY')}</td>
                                    <td>
                                        <div class="order-items">
                                            ${order.items.map(item => `
                                                <div class="item-row">
                                                    <span class="item-name">${item.name}</span>
                                                    <span class="item-qty">${item.received}/${item.qty}</span>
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
                                            <button class="btn btn-sm btn-ghost receive-order-btn" data-order-id="${order.id}" title="Receive Order">
                                                <i class="fas fa-box-open"></i>
                                            </button>
                                            <button class="btn btn-sm btn-ghost approve-order-btn" data-order-id="${order.id}" title="Approve Order">
                                                <i class="fas fa-check"></i>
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
    
    // Render suppliers view
    renderSuppliers() {
        return `
            <div class="suppliers-view">
                <div class="view-header">
                    <h2>Suppliers</h2>
                    <div class="view-actions">
                        <button class="btn btn-primary new-supplier-btn">
                            <i class="fas fa-truck"></i>
                            Add Supplier
                        </button>
                    </div>
                </div>
                
                <div class="suppliers-grid">
                    ${this.data.suppliers.map(supplier => `
                        <div class="supplier-card">
                            <div class="supplier-header">
                                <div class="supplier-avatar">
                                    <i class="fas fa-truck"></i>
                                </div>
                                <div class="supplier-status">
                                    <span class="status-badge ${supplier.status}">${supplier.status}</span>
                                </div>
                            </div>
                            
                            <div class="supplier-info">
                                <h3>${supplier.name}</h3>
                                <p class="supplier-contact">${supplier.contactPerson}</p>
                                <p class="supplier-email">${supplier.email}</p>
                                <p class="supplier-phone">${supplier.phone}</p>
                                <p class="supplier-address">${supplier.address}</p>
                                <p class="supplier-category">${supplier.category}</p>
                            </div>
                            
                            <div class="supplier-stats">
                                <div class="stat">
                                    <span class="stat-label">Orders</span>
                                    <span class="stat-value">${supplier.totalOrders}</span>
                                </div>
                                <div class="stat">
                                    <span class="stat-label">Total Value</span>
                                    <span class="stat-value">${Helpers.number.formatCurrency(supplier.totalValue)}</span>
                                </div>
                                <div class="stat">
                                    <span class="stat-label">Rating</span>
                                    <span class="stat-value">
                                        <i class="fas fa-star"></i>
                                        ${supplier.rating}
                                    </span>
                                </div>
                                <div class="stat">
                                    <span class="stat-label">Payment Terms</span>
                                    <span class="stat-value">${supplier.paymentTerms}</span>
                                </div>
                            </div>
                            
                            <div class="supplier-actions">
                                <button class="btn btn-sm btn-primary" onclick="purchaseModule.viewSupplier('${supplier.id}')">
                                    <i class="fas fa-eye"></i> View
                                </button>
                                <button class="btn btn-sm btn-outline" onclick="purchaseModule.editSupplier('${supplier.id}')">
                                    <i class="fas fa-edit"></i> Edit
                                </button>
                                <button class="btn btn-sm btn-outline" onclick="purchaseModule.createOrderForSupplier('${supplier.id}')">
                                    <i class="fas fa-plus"></i> New Order
                                </button>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    },
    
    // Render receiving view
    renderReceiving() {
        return `
            <div class="receiving-view">
                <div class="view-header">
                    <h2>Goods Receiving</h2>
                    <div class="view-filters">
                        <select class="form-select filter-select" data-filter="status">
                            <option value="all">All Status</option>
                            <option value="pending">Pending Receipt</option>
                            <option value="partial">Partial Receipt</option>
                            <option value="completed">Completed</option>
                        </select>
                    </div>
                </div>
                
                <div class="receiving-content">
                    <div class="pending-receipts">
                        <h3>Pending Receipts</h3>
                        <div class="receipts-list">
                            ${this.data.purchaseOrders.filter(order => order.status === 'pending' || order.status === 'partial').map(order => `
                                <div class="receipt-item">
                                    <div class="receipt-info">
                                        <div class="receipt-id">${order.id}</div>
                                        <div class="receipt-supplier">${order.supplierName}</div>
                                        <div class="receipt-date">Expected: ${Helpers.date.format(order.expectedDate, 'MM/DD/YYYY')}</div>
                                    </div>
                                    <div class="receipt-items">
                                        ${order.items.map(item => `
                                            <div class="receipt-item-row">
                                                <span class="item-name">${item.name}</span>
                                                <span class="item-qty">${item.received}/${item.qty}</span>
                                            </div>
                                        `).join('')}
                                    </div>
                                    <div class="receipt-actions">
                                        <button class="btn btn-sm btn-primary receive-order-btn" data-order-id="${order.id}">
                                            <i class="fas fa-box-open"></i> Receive
                                        </button>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                    
                    <div class="recent-receipts">
                        <h3>Recent Receipts</h3>
                        <div class="receipts-table-container">
                            <table class="data-table">
                                <thead>
                                    <tr>
                                        <th>Receipt ID</th>
                                        <th>Purchase Order</th>
                                        <th>Supplier</th>
                                        <th>Date</th>
                                        <th>Received By</th>
                                        <th>Status</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${this.data.receipts.map(receipt => `
                                        <tr>
                                            <td><code>${receipt.id}</code></td>
                                            <td><code>${receipt.purchaseOrderId}</code></td>
                                            <td>${this.getSupplierName(receipt.supplierId)}</td>
                                            <td>${Helpers.date.format(receipt.date, 'MM/DD/YYYY')}</td>
                                            <td>${receipt.receivedBy}</td>
                                            <td>
                                                <span class="status-badge ${receipt.status}">${receipt.status}</span>
                                            </td>
                                            <td>
                                                <div class="action-buttons">
                                                    <button class="btn btn-sm btn-ghost" onclick="purchaseModule.viewReceipt('${receipt.id}')" title="View Receipt">
                                                        <i class="fas fa-eye"></i>
                                                    </button>
                                                    <button class="btn btn-sm btn-ghost" onclick="purchaseModule.printReceipt('${receipt.id}')" title="Print Receipt">
                                                        <i class="fas fa-print"></i>
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    `).join('')}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        `;
    },
    
    // Render analytics view
    renderAnalytics() {
        return `
            <div class="analytics-view">
                <div class="view-header">
                    <h2>Purchase Analytics</h2>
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
                        <h3>Purchase Trend</h3>
                        <div class="chart-container">
                            <div class="chart-placeholder">
                                <i class="fas fa-chart-line"></i>
                                <p>Purchase trend chart would be displayed here</p>
                            </div>
                        </div>
                    </div>
                    
                    <div class="analytics-section">
                        <h3>Top Suppliers by Value</h3>
                        <div class="top-suppliers">
                            <div class="supplier-item">
                                <div class="supplier-name">Electronics Wholesale</div>
                                <div class="supplier-orders">32 orders</div>
                                <div class="supplier-revenue">$180,000</div>
                            </div>
                            <div class="supplier-item">
                                <div class="supplier-name">Tech Solutions LLC</div>
                                <div class="supplier-orders">25 orders</div>
                                <div class="supplier-revenue">$125,000</div>
                            </div>
                            <div class="supplier-item">
                                <div class="supplier-name">Office Furniture Pro</div>
                                <div class="supplier-orders">18 orders</div>
                                <div class="supplier-revenue">$85,000</div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="analytics-section">
                        <h3>Category Breakdown</h3>
                        <div class="category-breakdown">
                            <div class="category-item">
                                <div class="category-name">Electronics</div>
                                <div class="category-percentage">45%</div>
                                <div class="category-value">$275,000</div>
                            </div>
                            <div class="category-item">
                                <div class="category-name">Furniture</div>
                                <div class="category-percentage">35%</div>
                                <div class="category-value">$85,000</div>
                            </div>
                            <div class="category-item">
                                <div class="category-name">Office Supplies</div>
                                <div class="category-percentage">20%</div>
                                <div class="category-value">$50,000</div>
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
        const content = this.window.element.querySelector('.window-content');
        content.innerHTML = this.render();
        this.bindEvents();
    },
    
    // Get filtered orders
    getFilteredOrders() {
        let orders = [...this.data.purchaseOrders];
        
        // Apply status filter
        if (this.state.filters.status !== 'all') {
            orders = orders.filter(order => order.status === this.state.filters.status);
        }
        
        // Apply supplier filter
        if (this.state.filters.supplier !== 'all') {
            orders = orders.filter(order => order.supplierId === this.state.filters.supplier);
        }
        
        // Apply date range filter
        const now = new Date();
        const filterDate = new Date();
        
        switch (this.state.filters.dateRange) {
            case 'week':
                filterDate.setDate(now.getDate() - 7);
                orders = orders.filter(order => order.date >= filterDate);
                break;
            case 'month':
                filterDate.setMonth(now.getMonth() - 1);
                orders = orders.filter(order => order.date >= filterDate);
                break;
            case 'quarter':
                filterDate.setMonth(now.getMonth() - 3);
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
        console.log('Searching purchase orders for:', query);
        this.refreshView();
    },
    
    // Update purchase statistics
    updatePurchaseStats() {
        this.data.purchaseStats.totalPurchases = this.data.purchaseOrders.reduce((sum, order) => sum + order.total, 0);
        this.data.purchaseStats.totalOrders = this.data.purchaseOrders.length;
        this.data.purchaseStats.averageOrderValue = this.data.purchaseStats.totalOrders > 0 
            ? this.data.purchaseStats.totalPurchases / this.data.purchaseStats.totalOrders 
            : 0;
        this.data.purchaseStats.pendingOrders = this.data.purchaseOrders.filter(order => 
            order.status === 'pending' || order.status === 'partial'
        ).length;
        this.data.purchaseStats.topSuppliers = this.data.suppliers
            .sort((a, b) => b.totalValue - a.totalValue)
            .slice(0, 5);
    },
    
    // Get supplier name by ID
    getSupplierName(supplierId) {
        const supplier = this.data.suppliers.find(s => s.id === supplierId);
        return supplier ? supplier.name : 'Unknown Supplier';
    },
    
    // Toggle dropdown
    toggleDropdown(button) {
        const dropdown = button.nextElementSibling;
        const isOpen = dropdown.classList.contains('show');
        
        // Close all other dropdowns
        document.querySelectorAll('.dropdown-menu.show').forEach(menu => {
            menu.classList.remove('show');
        });
        
        if (!isOpen) {
            dropdown.classList.add('show');
            button.classList.add('active');
            
            // Add click outside handler
            setTimeout(() => {
                document.addEventListener('click', this.handleClickOutside.bind(this, button));
            }, 0);
        } else {
            button.classList.remove('active');
        }
    },
    
    // Handle click outside dropdown
    handleClickOutside(button, event) {
        const dropdown = button.nextElementSibling;
        if (!dropdown.contains(event.target) && !button.contains(event.target)) {
            dropdown.classList.remove('show');
            button.classList.remove('active');
            document.removeEventListener('click', this.handleClickOutside.bind(this, button));
        }
    },
    
    // Show new supplier modal
    showNewSupplierModal() {
        HoorERP.showNotification('New Supplier modal would open here', 'info');
    },
    
    // Get Purchase Request form HTML template
    getPurchaseRequestFormHTML() {
        return `
            <!-- Compact Toolbar -->
            <div class="toolbar">
                <div class="toolbar-group">
                    <button class="btn-tool primary" id="saveBtn" title="Save (Ctrl+S)">
                        <i class="fas fa-save"></i> Save
                    </button>
                    <button class="btn-tool accent" id="submitBtn" title="Submit for Approval">
                        <i class="fas fa-paper-plane"></i> Submit
                    </button>
                    <button class="btn-tool success" id="convertToPOBtn" title="Convert to Purchase Order">
                        <i class="fas fa-shopping-cart"></i> Convert to PO
                    </button>
                </div>

                <div class="toolbar-group">
                    <button class="btn-tool" id="printBtn" title="Print (Ctrl+P)">
                        <i class="fas fa-print"></i> Print
                    </button>
                    <button class="btn-tool" id="exportPDFBtn" title="Export PDF">
                        <i class="fas fa-file-pdf"></i> PDF
                    </button>
                    <button class="btn-tool" id="exportExcelBtn" title="Export Excel">
                        <i class="fas fa-file-excel"></i> Excel
                    </button>
                </div>

                <div class="toolbar-group">
                    <button class="btn-tool" id="importBtn" title="Import from Template">
                        <i class="fas fa-file-import"></i> Import
                    </button>
                    <button class="btn-tool" id="recalcBtn" title="Recalculate (F9)">
                        <i class="fas fa-calculator"></i> Recalc
                    </button>
                </div>

                <div class="toolbar-group">
                    <button class="btn-tool" id="clearBtn" title="Clear Draft">
                        <i class="fas fa-eraser"></i> Clear
                    </button>
                </div>
            </div>

            <!-- Compact Header -->
            <div class="page-header">
                <div class="doc-info">
                    <div class="doc-icon">
                        <i class="fas fa-clipboard-list"></i>
                    </div>
                    <div>
                        <h1 class="doc-title">Purchase Request</h1>
                        <p class="doc-subtitle">Enterprise Solutions</p>
                    </div>
                </div>

                <div></div>

                <div class="doc-meta">
                    <div class="meta-item">
                        <div class="meta-label">Status</div>
                        <div><span class="status-badge">DRAFT</span></div>
                    </div>
                    <div class="meta-item">
                        <div class="meta-label">Request #</div>
                        <div class="meta-value">PR-2025-00123</div>
                    </div>
                    <div class="meta-item">
                        <div class="meta-label">Date</div>
                        <div class="meta-value" id="currentDate">25-Sep-2025</div>
                    </div>
                </div>
            </div>

            <!-- Request Information -->
            <div class="form-section">
                <div class="section-header" onclick="purchaseModule.toggleSection(this)">
                    <h2 class="section-title"><i class="fas fa-user"></i> Request Information</h2>
                    <i class="fas fa-chevron-up"></i>
                </div>
                <div class="section-body">
                    <div class="form-row">
                        <div class="form-group">
                            <label class="form-label">Requested By <span class="required">*</span></label>
                            <input type="text" class="form-control" id="requestedBy" value="John Smith" readonly>
                        </div>
                        <div class="form-group">
                            <label class="form-label">Department <span class="required">*</span></label>
                            <select class="form-select" id="department">
                                <option value="IT" selected>IT Department</option>
                                <option value="HR">Human Resources</option>
                                <option value="Finance">Finance</option>
                                <option value="Operations">Operations</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label class="form-label">Priority <span class="required">*</span></label>
                            <select class="form-select" id="priority">
                                <option value="Low">Low</option>
                                <option value="Medium" selected>Medium</option>
                                <option value="High">High</option>
                                <option value="Urgent">Urgent</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label class="form-label">Required Date</label>
                            <input type="date" class="form-control" id="requiredDate" value="2025-10-15">
                        </div>
                    </div>
                    <div class="form-row">
                        <div class="form-group">
                            <label class="form-label">Purpose/Justification</label>
                            <textarea class="form-control" id="purpose" placeholder="Brief description of why this purchase is needed"></textarea>
                        </div>
                        <div class="form-group">
                            <label class="form-label">Budget Code</label>
                            <input type="text" class="form-control" id="budgetCode" placeholder="BUD-2025-IT-001">
                        </div>
                    </div>
                </div>
            </div>

            <!-- Supplier Information -->
            <div class="form-section">
                <div class="section-header" onclick="purchaseModule.toggleSection(this)">
                    <h2 class="section-title"><i class="fas fa-building"></i> Preferred Supplier</h2>
                    <i class="fas fa-chevron-up"></i>
                </div>
                <div class="section-body">
                    <div class="form-row">
                        <div class="form-group">
                            <label class="form-label">Supplier <span class="required">*</span></label>
                            <div class="supplier-search-container">
                                <input type="text" class="form-control" id="supplierName" placeholder="Type to search suppliers..." autocomplete="off">
                                <div class="supplier-dropdown" id="supplierDropdown" style="display: none;">
                                    <div class="supplier-search-header">
                                        <input type="text" class="form-control" id="supplierSearchInput" placeholder="Search suppliers..." autocomplete="off">
                                        <button class="btn btn-tool" id="clearSupplierSearch">
                                            <i class="fas fa-times"></i>
                                        </button>
                                    </div>
                                    <div class="supplier-list" id="supplierList">
                                        <!-- Supplier options will be populated here -->
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="form-group">
                            <label class="form-label">Supplier Code</label>
                            <input type="text" class="form-control" id="supplierCode" readonly>
                        </div>
                        <div class="form-group">
                            <label class="form-label">Contact Person</label>
                            <input type="text" class="form-control" id="supplierContact">
                        </div>
                        <div class="form-group">
                            <label class="form-label">Phone</label>
                            <input type="text" class="form-control" id="supplierPhone">
                        </div>
                    </div>
                    <div class="form-row">
                        <div class="form-group">
                            <label class="form-label">Address</label>
                            <textarea class="form-control" id="supplierAddress"></textarea>
                        </div>
                        <div class="form-group">
                            <label class="form-label">Email</label>
                            <input type="email" class="form-control" id="supplierEmail">
                        </div>
                    </div>
                </div>
            </div>

            <!-- Request Items Table -->
            <div class="table-container">
                <div class="table-header">
                    <h2 class="section-title"><i class="fas fa-list"></i> Request Items</h2>
                    <button class="btn-add" onclick="purchaseModule.addPRRow()">
                        <i class="fas fa-plus"></i> Add Item
                    </button>
                </div>

                <!-- Search and Filter Bar -->
                <div class="search-filter-bar">
                    <div class="search-box">
                        <i class="fas fa-search"></i>
                        <input type="text" id="itemSearch" placeholder="Search by item code, description, or scan barcode..." autocomplete="off">
                    </div>

                    <div class="filter-group">
                        <select id="categoryFilter" class="filter-select">
                            <option value="">All Categories</option>
                            <option value="Electronics">Electronics</option>
                            <option value="Office">Office Supplies</option>
                            <option value="Industrial">Industrial</option>
                            <option value="Technology">Technology</option>
                        </select>

                        <select id="priorityFilter" class="filter-select">
                            <option value="">All Priorities</option>
                            <option value="Low">Low</option>
                            <option value="Medium">Medium</option>
                            <option value="High">High</option>
                            <option value="Urgent">Urgent</option>
                        </select>

                        <button id="clearFilters" class="btn-tool">
                            <i class="fas fa-times"></i> Clear
                        </button>
                    </div>

                    <div class="scanner-controls">
                        <button id="toggleScanner" class="btn-scanner">
                            <i class="fas fa-barcode"></i> Scanner Mode
                        </button>
                        <div id="scannerIndicator" class="scanner-indicator" style="display: none;"></div>
                    </div>
                </div>

                <div class="table-wrapper">
                    <table class="erp-table" id="requestTable">
                        <thead>
                            <tr>
                                <th class="center" style="width: 40px;">SL</th>
                                <th style="min-width: 100px;">Item Code</th>
                                <th style="min-width: 200px;">Description</th>
                                <th class="center" style="width: 80px;">Qty</th>
                                <th class="center" style="width: 60px;">UoM</th>
                                <th class="right" style="width: 90px;">Est. Price</th>
                                <th class="center" style="width: 80px;">Priority</th>
                                <th style="min-width: 120px;">Specifications</th>
                                <th class="right" style="width: 100px;">Line Total</th>
                                <th class="center" style="width: 60px;">Action</th>
                            </tr>
                        </thead>
                        <tbody id="tableBody">
                            <tr>
                                <td class="row-num center">01</td>
                                <td class="inline-edit-cell item-code" contenteditable="true" data-field="item-code">LAPTOP001<span class="edit-indicator"><i class="fas fa-edit"></i></span></td>
                                <td class="inline-edit-cell description" contenteditable="true" data-field="description">Dell Laptop Core i5<span class="edit-indicator"><i class="fas fa-edit"></i></span></td>
                                <td contenteditable="true" class="center qty">2</td>
                                <td class="center uom">PCS</td>
                                <td class="right est-price">450.00</td>
                                <td>
                                    <select class="form-select priority">
                                        <option value="Low">Low</option>
                                        <option value="Medium" selected>Medium</option>
                                        <option value="High">High</option>
                                        <option value="Urgent">Urgent</option>
                                    </select>
                                </td>
                                <td class="inline-edit-cell specifications" contenteditable="true" data-field="specifications">Core i5, 8GB RAM, 256GB SSD<span class="edit-indicator"><i class="fas fa-edit"></i></span></td>
                                <td class="right line-total">900.00</td>
                                <td class="center">
                                    <button class="btn-sm btn-danger" onclick="purchaseModule.deletePRRow(this)" title="Delete">
                                        <i class="fas fa-trash"></i>
                                    </button>
                                </td>
                            </tr>
                            <tr>
                                <td class="row-num center">02</td>
                                <td class="inline-edit-cell item-code" contenteditable="true" data-field="item-code">MOUSE001<span class="edit-indicator"><i class="fas fa-edit"></i></span></td>
                                <td class="inline-edit-cell description" contenteditable="true" data-field="description">Wireless Mouse<span class="edit-indicator"><i class="fas fa-edit"></i></span></td>
                                <td contenteditable="true" class="center qty">5</td>
                                <td class="center uom">PCS</td>
                                <td class="right est-price">45.40</td>
                                <td>
                                    <select class="form-select priority">
                                        <option value="Low" selected>Low</option>
                                        <option value="Medium">Medium</option>
                                        <option value="High">High</option>
                                        <option value="Urgent">Urgent</option>
                                    </select>
                                </td>
                                <td class="inline-edit-cell specifications" contenteditable="true" data-field="specifications">Wireless, USB receiver<span class="edit-indicator"><i class="fas fa-edit"></i></span></td>
                                <td class="right line-total">227.00</td>
                                <td class="center">
                                    <button class="btn-sm btn-danger" onclick="purchaseModule.deletePRRow(this)" title="Delete">
                                        <i class="fas fa-trash"></i>
                                    </button>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- Compact Summary -->
            <div class="summary-panel">
                <div class="summary-grid">
                    <div class="summary-left">
                        <div class="summary-row">
                            <span class="summary-label"><i class="fas fa-list-alt"></i> Subtotal</span>
                            <span class="summary-value" id="subtotal">OMR 1,127.00</span>
                        </div>
                        <div class="summary-row highlight">
                            <span class="summary-label"><i class="fas fa-percentage"></i> Tax (5%)</span>
                            <span class="summary-value" id="tax">OMR 56.35</span>
                        </div>
                        <div class="summary-row">
                            <span class="summary-label"><i class="fas fa-truck"></i> Shipping</span>
                            <span class="summary-value" id="shipping">OMR 0.00</span>
                        </div>
                        <div class="summary-row total">
                            <span class="summary-label"><i class="fas fa-clipboard-list"></i> Total Request Value</span>
                            <span class="summary-value" id="grandTotal">OMR 1,183.35</span>
                        </div>
                    </div>

                    <div class="stats-box">
                        <div class="stats-title"><i class="fas fa-chart-bar"></i> Statistics</div>
                        <div class="stat-item">
                            <span class="stat-label"><i class="fas fa-box"></i> Request Items</span>
                            <span class="stat-value" id="itemCount">2</span>
                        </div>
                        <div class="stat-item">
                            <span class="stat-label"><i class="fas fa-sort-numeric-up"></i> Total Qty</span>
                            <span class="stat-value" id="totalQty">7</span>
                        </div>
                        <div class="stat-item">
                            <span class="stat-label"><i class="fas fa-dollar-sign"></i> Avg Value</span>
                            <span class="stat-value" id="avgValue">OMR 563.50</span>
                        </div>
                        <div class="stat-item">
                            <span class="stat-label"><i class="fas fa-percentage"></i> Tax Rate</span>
                            <span class="stat-value" id="taxRate">5%</span>
                        </div>
                    </div>
                </div>
            </div>
        `;
    },

    // Get Purchase Order form HTML template
    getPurchaseOrderFormHTML() {
        return `
            <!-- Compact Toolbar -->
            <div class="toolbar">
                <div class="toolbar-group">
                    <button class="btn-tool primary" id="saveBtn" title="Save (Ctrl+S)">
                        <i class="fas fa-save"></i> Save
                    </button>
                    <button class="btn-tool accent" id="submitBtn" title="Submit for Approval">
                        <i class="fas fa-paper-plane"></i> Submit
                    </button>
                    <button class="btn-tool success" id="approveBtn" title="Approve Order" style="display: none;">
                        <i class="fas fa-check"></i> Approve
                    </button>
                </div>

                <div class="toolbar-group">
                    <button class="btn-tool" id="printBtn" title="Print (Ctrl+P)">
                        <i class="fas fa-print"></i> Print
                    </button>
                    <button class="btn-tool" id="exportPDFBtn" title="Export PDF">
                        <i class="fas fa-file-pdf"></i> PDF
                    </button>
                    <button class="btn-tool" id="exportExcelBtn" title="Export Excel">
                        <i class="fas fa-file-excel"></i> Excel
                    </button>
                </div>

                <div class="toolbar-group">
                    <button class="btn-tool" id="importPRBtn" title="Import from Purchase Request">
                        <i class="fas fa-file-import"></i> Import PR
                    </button>
                    <button class="btn-tool" id="recalcBtn" title="Recalculate (F9)">
                        <i class="fas fa-calculator"></i> Recalc
                    </button>
                </div>

                <div class="toolbar-group">
                    <button class="btn-tool" id="clearBtn" title="Clear Draft">
                        <i class="fas fa-eraser"></i> Clear
                    </button>
                </div>
            </div>

            <!-- Compact Header -->
            <div class="page-header">
                <div class="doc-info">
                    <div class="doc-icon">
                        <i class="fas fa-shopping-cart"></i>
                    </div>
                    <div>
                        <h1 class="doc-title">Purchase Order</h1>
                        <p class="doc-subtitle">Enterprise Solutions</p>
                    </div>
                </div>

                <div></div>

                <div class="doc-meta">
                    <div class="meta-item">
                        <div class="meta-label">Status</div>
                        <div><span class="status-badge" id="orderStatus">DRAFT</span></div>
                    </div>
                    <div class="meta-item">
                        <div class="meta-label">Order #</div>
                        <div class="meta-value">PO-2025-00123</div>
                    </div>
                    <div class="meta-item">
                        <div class="meta-label">Date</div>
                        <div class="meta-value" id="currentDate">25-Sep-2025</div>
                    </div>
                </div>
            </div>

            <!-- Approval Workflow -->
            <div class="approval-workflow">
                <div class="workflow-steps">
                    <div class="workflow-step completed">
                        <div class="step-icon">
                            <i class="fas fa-clipboard-list"></i>
                        </div>
                        <div class="step-label">Purchase Request</div>
                    </div>
                    <div class="workflow-arrow">
                        <i class="fas fa-arrow-right"></i>
                    </div>
                    <div class="workflow-step current">
                        <div class="step-icon">
                            <i class="fas fa-shopping-cart"></i>
                        </div>
                        <div class="step-label">Purchase Order</div>
                    </div>
                    <div class="workflow-arrow">
                        <i class="fas fa-arrow-right"></i>
                    </div>
                    <div class="workflow-step">
                        <div class="step-icon">
                            <i class="fas fa-check-circle"></i>
                        </div>
                        <div class="step-label">Approval</div>
                    </div>
                    <div class="workflow-arrow">
                        <i class="fas fa-arrow-right"></i>
                    </div>
                    <div class="workflow-step">
                        <div class="step-icon">
                            <i class="fas fa-truck"></i>
                        </div>
                        <div class="step-label">Delivery</div>
                    </div>
                    <div class="workflow-arrow">
                        <i class="fas fa-arrow-right"></i>
                    </div>
                    <div class="workflow-step">
                        <div class="step-icon">
                            <i class="fas fa-receipt"></i>
                        </div>
                        <div class="step-label">Invoice</div>
                    </div>
                </div>
            </div>

            <!-- Order Information -->
            <div class="form-section">
                <div class="section-header" onclick="purchaseModule.toggleSection(this)">
                    <h2 class="section-title"><i class="fas fa-info-circle"></i> Order Information</h2>
                    <i class="fas fa-chevron-up"></i>
                </div>
                <div class="section-body">
                    <div class="form-row">
                        <div class="form-group">
                            <label class="form-label">Order Date <span class="required">*</span></label>
                            <input type="date" class="form-control" id="orderDate" value="2025-09-25">
                        </div>
                        <div class="form-group">
                            <label class="form-label">Required Date</label>
                            <input type="date" class="form-control" id="requiredDate" value="2025-10-15">
                        </div>
                        <div class="form-group">
                            <label class="form-label">Payment Terms</label>
                            <select class="form-select" id="paymentTerms">
                                <option value="Net 30" selected>Net 30</option>
                                <option value="Net 15">Net 15</option>
                                <option value="Net 60">Net 60</option>
                                <option value="COD">Cash on Delivery</option>
                                <option value="Prepaid">Prepaid</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label class="form-label">Delivery Terms</label>
                            <select class="form-select" id="deliveryTerms">
                                <option value="FOB" selected>FOB</option>
                                <option value="CIF">CIF</option>
                                <option value="EXW">EXW</option>
                                <option value="DDP">DDP</option>
                            </select>
                        </div>
                    </div>
                    <div class="form-row">
                        <div class="form-group">
                            <label class="form-label">Reference PR #</label>
                            <input type="text" class="form-control" id="referencePR" value="PR-2025-00123" readonly>
                        </div>
                        <div class="form-group">
                            <label class="form-label">Budget Code</label>
                            <input type="text" class="form-control" id="budgetCode" value="BUD-2025-IT-001" readonly>
                        </div>
                        <div class="form-group">
                            <label class="form-label">Department</label>
                            <input type="text" class="form-control" id="department" value="IT Department" readonly>
                        </div>
                        <div class="form-group">
                            <label class="form-label">Requested By</label>
                            <input type="text" class="form-control" id="requestedBy" value="John Smith" readonly>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Supplier Information -->
            <div class="form-section">
                <div class="section-header" onclick="purchaseModule.toggleSection(this)">
                    <h2 class="section-title"><i class="fas fa-building"></i> Supplier Information</h2>
                    <i class="fas fa-chevron-up"></i>
                </div>
                <div class="section-body">
                    <div class="form-row">
                        <div class="form-group">
                            <label class="form-label">Supplier <span class="required">*</span></label>
                            <div class="supplier-search-container">
                                <input type="text" class="form-control" id="supplierName" placeholder="Type to search suppliers..." autocomplete="off">
                                <div class="supplier-dropdown" id="supplierDropdown" style="display: none;">
                                    <div class="supplier-search-header">
                                        <input type="text" class="form-control" id="supplierSearchInput" placeholder="Search suppliers..." autocomplete="off">
                                        <button class="btn btn-tool" id="clearSupplierSearch">
                                            <i class="fas fa-times"></i>
                                        </button>
                                    </div>
                                    <div class="supplier-list" id="supplierList">
                                        <!-- Supplier options will be populated here -->
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="form-group">
                            <label class="form-label">Supplier Code</label>
                            <input type="text" class="form-control" id="supplierCode" readonly>
                        </div>
                        <div class="form-group">
                            <label class="form-label">Contact Person</label>
                            <input type="text" class="form-control" id="supplierContact">
                        </div>
                        <div class="form-group">
                            <label class="form-label">Phone</label>
                            <input type="text" class="form-control" id="supplierPhone">
                        </div>
                    </div>
                    <div class="form-row">
                        <div class="form-group">
                            <label class="form-label">Billing Address</label>
                            <textarea class="form-control" id="billingAddress"></textarea>
                        </div>
                        <div class="form-group">
                            <label class="form-label">Shipping Address</label>
                            <textarea class="form-control" id="shippingAddress"></textarea>
                        </div>
                        <div class="form-group">
                            <label class="form-label">Email</label>
                            <input type="email" class="form-control" id="supplierEmail">
                        </div>
                        <div class="form-group">
                            <label class="form-label">Tax ID</label>
                            <input type="text" class="form-control" id="supplierTaxId">
                        </div>
                    </div>
                </div>
            </div>

            <!-- Order Items Table -->
            <div class="table-container">
                <div class="table-header">
                    <h2 class="section-title"><i class="fas fa-list"></i> Order Items</h2>
                    <button class="btn-add" onclick="purchaseModule.addRow()">
                        <i class="fas fa-plus"></i> Add Item
                    </button>
                </div>

                <!-- Search and Filter Bar -->
                <div class="search-filter-bar">
                    <div class="search-box">
                        <i class="fas fa-search"></i>
                        <input type="text" id="itemSearch" placeholder="Search by item code, description, or scan barcode..." autocomplete="off">
                    </div>

                    <div class="filter-group">
                        <select id="categoryFilter" class="filter-select">
                            <option value="">All Categories</option>
                            <option value="Electronics">Electronics</option>
                            <option value="Office">Office Supplies</option>
                            <option value="Industrial">Industrial</option>
                            <option value="Technology">Technology</option>
                        </select>

                        <select id="statusFilter" class="filter-select">
                            <option value="">All Status</option>
                            <option value="Pending">Pending</option>
                            <option value="Ordered">Ordered</option>
                            <option value="Shipped">Shipped</option>
                            <option value="Delivered">Delivered</option>
                        </select>

                        <button id="clearFilters" class="btn-tool">
                            <i class="fas fa-times"></i> Clear
                        </button>
                    </div>

                    <div class="scanner-controls">
                        <button id="toggleScanner" class="btn-scanner">
                            <i class="fas fa-barcode"></i> Scanner Mode
                        </button>
                        <div id="scannerIndicator" class="scanner-indicator" style="display: none;"></div>
                    </div>
                </div>

                <div class="table-wrapper">
                    <table class="erp-table" id="orderTable">
                        <thead>
                            <tr>
                                <th class="center" style="width: 40px;">SL</th>
                                <th style="min-width: 100px;">Item Code</th>
                                <th style="min-width: 200px;">Description</th>
                                <th class="center" style="width: 80px;">Qty</th>
                                <th class="center" style="width: 60px;">UoM</th>
                                <th class="right" style="width: 90px;">Unit Price</th>
                                <th class="right" style="width: 80px;">Discount %</th>
                                <th class="center" style="width: 80px;">Status</th>
                                <th class="right" style="width: 100px;">Line Total</th>
                                <th class="center" style="width: 60px;">Action</th>
                            </tr>
                        </thead>
                        <tbody id="tableBody">
                            <tr>
                                <td class="row-num center">01</td>
                                <td class="inline-edit-cell item-code" contenteditable="true" data-field="item-code">LAPTOP001<span class="edit-indicator"><i class="fas fa-edit"></i></span></td>
                                <td class="inline-edit-cell description" contenteditable="true" data-field="description">Dell Laptop Core i5<span class="edit-indicator"><i class="fas fa-edit"></i></span></td>
                                <td contenteditable="true" class="center qty">2</td>
                                <td class="center uom">PCS</td>
                                <td class="right unit-price">450.00</td>
                                <td class="right discount">5.00</td>
                                <td>
                                    <select class="form-select status">
                                        <option value="Pending" selected>Pending</option>
                                        <option value="Ordered">Ordered</option>
                                        <option value="Shipped">Shipped</option>
                                        <option value="Delivered">Delivered</option>
                                    </select>
                                </td>
                                <td class="right line-total">855.00</td>
                                <td class="center">
                                    <button class="btn-sm btn-danger" onclick="purchaseModule.deleteRow(this)" title="Delete">
                                        <i class="fas fa-trash"></i>
                                    </button>
                                </td>
                            </tr>
                            <tr>
                                <td class="row-num center">02</td>
                                <td class="inline-edit-cell item-code" contenteditable="true" data-field="item-code">MOUSE001<span class="edit-indicator"><i class="fas fa-edit"></i></span></td>
                                <td class="inline-edit-cell description" contenteditable="true" data-field="description">Wireless Mouse<span class="edit-indicator"><i class="fas fa-edit"></i></span></td>
                                <td contenteditable="true" class="center qty">5</td>
                                <td class="center uom">PCS</td>
                                <td class="right unit-price">45.40</td>
                                <td class="right discount">0.00</td>
                                <td>
                                    <select class="form-select status">
                                        <option value="Pending" selected>Pending</option>
                                        <option value="Ordered">Ordered</option>
                                        <option value="Shipped">Shipped</option>
                                        <option value="Delivered">Delivered</option>
                                    </select>
                                </td>
                                <td class="right line-total">227.00</td>
                                <td class="center">
                                    <button class="btn-sm btn-danger" onclick="purchaseModule.deleteRow(this)" title="Delete">
                                        <i class="fas fa-trash"></i>
                                    </button>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- Compact Summary -->
            <div class="summary-panel">
                <div class="summary-grid">
                    <div class="summary-left">
                        <div class="summary-row">
                            <span class="summary-label"><i class="fas fa-list-alt"></i> Subtotal</span>
                            <span class="summary-value" id="subtotal">OMR 1,082.00</span>
                        </div>
                        <div class="summary-row">
                            <span class="summary-label"><i class="fas fa-percentage"></i> Discount</span>
                            <span class="summary-value" id="discount">OMR 45.00</span>
                        </div>
                        <div class="summary-row highlight">
                            <span class="summary-label"><i class="fas fa-percentage"></i> Tax (5%)</span>
                            <span class="summary-value" id="tax">OMR 51.85</span>
                        </div>
                        <div class="summary-row">
                            <span class="summary-label"><i class="fas fa-truck"></i> Shipping</span>
                            <span class="summary-value" id="shipping">OMR 25.00</span>
                        </div>
                        <div class="summary-row total">
                            <span class="summary-label"><i class="fas fa-shopping-cart"></i> Total Order Value</span>
                            <span class="summary-value" id="grandTotal">OMR 1,113.85</span>
                        </div>
                    </div>

                    <div class="stats-box">
                        <div class="stats-title"><i class="fas fa-chart-bar"></i> Statistics</div>
                        <div class="stat-item">
                            <span class="stat-label"><i class="fas fa-box"></i> Order Items</span>
                            <span class="stat-value" id="itemCount">2</span>
                        </div>
                        <div class="stat-item">
                            <span class="stat-label"><i class="fas fa-sort-numeric-up"></i> Total Qty</span>
                            <span class="stat-value" id="totalQty">7</span>
                        </div>
                        <div class="stat-item">
                            <span class="stat-label"><i class="fas fa-dollar-sign"></i> Avg Value</span>
                            <span class="stat-value" id="avgValue">OMR 541.00</span>
                        </div>
                        <div class="stat-item">
                            <span class="stat-label"><i class="fas fa-percentage"></i> Tax Rate</span>
                            <span class="stat-value" id="taxRate">5%</span>
                        </div>
                    </div>
                </div>
            </div>
        `;
    },

    // Load Purchase Order form
    loadPurchaseOrderForm() {
        const formWindow = WindowManager.createWindow({
            title: 'Purchase Order / LPO',
            icon: 'fas fa-shopping-cart',
            width: 1400,
            height: 900,
            id: 'purchase-order-form-window'
        });

        const formContent = this.getPurchaseOrderFormHTML();
        formWindow.setContent(formContent);

        // Initialize form functionality
        this.initializePurchaseOrderForm(formWindow);

        // Bind form submission
        this.bindFormSubmission(formWindow, 'purchase-order');
    },
    
    // Load Purchase Request form
    loadPurchaseRequestForm() {
        const formWindow = WindowManager.createWindow({
            title: 'Purchase Request (PR)',
            icon: 'fas fa-clipboard-list',
            width: 1400,
            height: 900,
            id: 'purchase-request-form-window'
        });

        const formContent = this.getPurchaseRequestFormHTML();
        formWindow.element.querySelector('.window-content').innerHTML = formContent;

        // Initialize form functionality
        this.initializePurchaseRequestForm(formWindow);

        // Bind form submission
        this.bindFormSubmission(formWindow, 'purchase-request');
    },
    
    // Load Goods Received Note form
    loadGRNForm() {
        const formWindow = WindowManager.createWindow({
            title: 'Goods Received Note (GRN)',
            icon: 'fas fa-box-open',
            width: 1400,
            height: 900,
            id: 'grn-form-window'
        });

        const formContent = this.getGRNFormHTML();
        formWindow.setContent(formContent);

        // Initialize form functionality
        this.initializeGRNForm(formWindow);

        // Bind form submission
        this.bindFormSubmission(formWindow, 'grn');
    },
    
    // Load Purchase Entry form
    loadPurchaseEntryForm() {
        const formWindow = WindowManager.createWindow({
            title: 'Purchase Entry',
            icon: 'fas fa-book',
            width: 1400,
            height: 900,
            id: 'purchase-entry-form-window'
        });

        const formContent = this.getPurchaseEntryFormHTML();
        formWindow.setContent(formContent);

        // Initialize form functionality
        this.initializePurchaseEntryForm(formWindow);

        // Bind form submission
        this.bindFormSubmission(formWindow, 'purchase-entry');
    },
    
    // Load Purchase Return form
    loadPurchaseReturnForm() {
        const formWindow = WindowManager.createWindow({
            title: 'Purchase Return',
            icon: 'fas fa-undo',
            width: 1400,
            height: 900,
            id: 'purchase-return-form-window'
        });

        const formContent = this.getPurchaseReturnFormHTML();
        formWindow.setContent(formContent);

        // Initialize form functionality
        this.initializePurchaseReturnForm(formWindow);

        // Bind form submission
        this.bindFormSubmission(formWindow, 'purchase-return');
    },
    
    // Bind form submission to module
    bindFormSubmission(formWindow, formType) {
        const form = formWindow.element.querySelector('form');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleFormSubmission(form, formType, formWindow);
            });
        }
    },
    
    // Handle form submission
    handleFormSubmission(form, formType, formWindow) {
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());
        
        // Add metadata
        data.formType = formType;
        data.createdAt = new Date();
        data.createdBy = HoorERP.currentUser?.name || 'System User';
        
        // Save to module data
        this.saveFormData(data, formType);
        
        // Show success message
        HoorERP.showNotification(`${formType.replace('-', ' ').toUpperCase()} created successfully!`, 'success');
        
        // Close form window
        formWindow.close();
        
        // Refresh module view
        this.refreshView();
    },
    
    // Save form data to module
    saveFormData(data, formType) {
        switch (formType) {
            case 'purchase-request':
                this.data.purchaseRequests = this.data.purchaseRequests || [];
                this.data.purchaseRequests.push({
                    id: `PR-${Date.now()}`,
                    ...data,
                    status: 'draft'
                });
                break;
            case 'purchase-order':
                this.data.purchaseOrders.push({
                    id: `PO-${Date.now()}`,
                    ...data,
                    status: 'pending'
                });
                break;
            case 'grn':
                this.data.receipts.push({
                    id: `GRN-${Date.now()}`,
                    ...data,
                    status: 'completed'
                });
                break;
            case 'purchase-entry':
                this.data.purchaseEntries = this.data.purchaseEntries || [];
                this.data.purchaseEntries.push({
                    id: `PE-${Date.now()}`,
                    ...data,
                    status: 'posted'
                });
                break;
            case 'purchase-return':
                this.data.purchaseReturns = this.data.purchaseReturns || [];
                this.data.purchaseReturns.push({
                    id: `PR-${Date.now()}`,
                    ...data,
                    status: 'pending'
                });
                break;
        }
        
        // Update statistics
        this.updatePurchaseStats();
    },
    
    // Receive order
    receiveOrder(orderId) {
        const order = this.data.purchaseOrders.find(o => o.id === orderId);
        if (order) {
            this.loadGRNForm();
        }
    },
    
    // Edit order
    editOrder(orderId) {
        const order = this.data.purchaseOrders.find(o => o.id === orderId);
        if (order) {
            this.loadPurchaseOrderForm();
        }
    },
    
    // Delete order
    deleteOrder(orderId) {
        if (confirm(`Are you sure you want to delete purchase order ${orderId}?`)) {
            this.data.purchaseOrders = this.data.purchaseOrders.filter(o => o.id !== orderId);
            this.updatePurchaseStats();
            this.refreshView();
            HoorERP.showNotification(`Purchase order ${orderId} deleted successfully`, 'success');
        }
    },
    
    // View order
    viewOrder(orderId) {
        const order = this.data.purchaseOrders.find(o => o.id === orderId);
        if (order) {
            HoorERP.showNotification(`View order ${orderId} modal would open here`, 'info');
        }
    },
    
    // Approve order
    approveOrder(orderId) {
        const order = this.data.purchaseOrders.find(o => o.id === orderId);
        if (order) {
            order.status = 'approved';
            this.updatePurchaseStats();
            this.refreshView();
            HoorERP.showNotification(`Order ${orderId} approved successfully`, 'success');
        }
    },
    
    // View supplier
    viewSupplier(supplierId) {
        HoorERP.showNotification(`View supplier ${supplierId} modal would open here`, 'info');
    },
    
    // Edit supplier
    editSupplier(supplierId) {
        HoorERP.showNotification(`Edit supplier ${supplierId} modal would open here`, 'info');
    },
    
    // Create order for supplier
    createOrderForSupplier(supplierId) {
        HoorERP.showNotification(`Create order for supplier ${supplierId} modal would open here`, 'info');
    },
    
    // View receipt
    viewReceipt(receiptId) {
        HoorERP.showNotification(`View receipt ${receiptId} modal would open here`, 'info');
    },
    
    // Print receipt
    printReceipt(receiptId) {
        HoorERP.showNotification(`Print receipt ${receiptId}`, 'info');
    },

    // Initialize Purchase Order form functionality
    initializePurchaseOrderForm(formWindow) {
        const formElement = formWindow.element;

        // Set current date
        const today = new Date();
        const currentDateElement = formElement.querySelector('#currentDate');
        if (currentDateElement) {
            currentDateElement.textContent = this.formatDate(today);
        }

        // Initialize enhanced supplier selection
        this.initializeSupplierSelection(formElement);

        // Initialize search and filter functionality
        this.initializeSearchAndFilter(formElement);

        // Initialize scanner mode
        this.initializeScannerMode(formElement);

        // Initialize table calculations
        this.recalculateAll(formElement);

        // Initialize inline editing
        this.initializeInlineEditing(formElement);

        // Initialize approval workflow
        this.initializeApprovalWorkflow(formElement);

        // Add event listeners for editable cells
        const editableCells = formElement.querySelectorAll('td[contenteditable="true"]');
        editableCells.forEach(cell => {
            cell.addEventListener('blur', () => {
                this.recalculateAll(formElement);
            });
        });

        // Bind toolbar buttons
        this.bindToolbarButtons(formElement);
    },

    // Initialize Purchase Request form functionality
    initializePurchaseRequestForm(formWindow) {
        const formElement = formWindow.element;

        // Set current date
        const today = new Date();
        const currentDateElement = formElement.querySelector('#currentDate');
        if (currentDateElement) {
            currentDateElement.textContent = this.formatDate(today);
        }

        // Initialize enhanced supplier selection
        this.initializeSupplierSelection(formElement);

        // Initialize search and filter functionality
        this.initializePRSearchAndFilter(formElement);

        // Initialize scanner mode
        this.initializeScannerMode(formElement);

        // Initialize table calculations
        this.recalculatePRAll(formElement);

        // Initialize inline editing
        this.initializeInlineEditing(formElement);

        // Add event listeners for editable cells
        const editableCells = formElement.querySelectorAll('td[contenteditable="true"]');
        editableCells.forEach(cell => {
            cell.addEventListener('blur', () => {
                this.recalculatePRAll(formElement);
            });
        });

        // Bind toolbar buttons
        this.bindPRToolbarButtons(formElement);
    },

    // Toggle section collapse
    toggleSection(element) {
        const section = element.closest('.form-section');
        section.classList.toggle('collapsed');
    },

    // Initialize approval workflow
    initializeApprovalWorkflow(formElement) {
        // Simulate workflow progression
        const steps = formElement.querySelectorAll('.workflow-step');
        const currentStep = 1; // Purchase Order is current step

        // Update workflow based on order status
        this.updateWorkflowStatus(formElement);
    },

    // Update workflow status based on order status
    updateWorkflowStatus(formElement) {
        const statusElement = formElement.querySelector('#orderStatus');
        if (!statusElement) return;

        const status = statusElement.textContent;
        const steps = formElement.querySelectorAll('.workflow-step');

        // Reset all steps
        steps.forEach(step => {
            step.classList.remove('completed', 'current');
        });

        // Set completed and current steps based on status
        if (status === 'DRAFT') {
            if (steps[0]) steps[0].classList.add('completed'); // PR completed
            if (steps[1]) steps[1].classList.add('current');   // PO current
        } else if (status === 'SUBMITTED') {
            if (steps[0]) steps[0].classList.add('completed'); // PR completed
            if (steps[1]) steps[1].classList.add('completed'); // PO completed
            if (steps[2]) steps[2].classList.add('current');   // Approval current
        } else if (status === 'APPROVED') {
            if (steps[0]) steps[0].classList.add('completed'); // PR completed
            if (steps[1]) steps[1].classList.add('completed'); // PO completed
            if (steps[2]) steps[2].classList.add('completed'); // Approval completed
            if (steps[3]) steps[3].classList.add('current');   // Delivery current
        }
    },

    // Enhanced supplier selection functionality
    initializeSupplierSelection(formElement) {
        const supplierInput = formElement.querySelector('#supplierName');
        const supplierDropdown = formElement.querySelector('#supplierDropdown');
        const supplierSearchInput = formElement.querySelector('#supplierSearchInput');
        const supplierList = formElement.querySelector('#supplierList');
        const clearSupplierSearch = formElement.querySelector('#clearSupplierSearch');

        if (!supplierInput || !supplierDropdown) return;

        // Sample suppliers data (in real app, this would come from API)
        const sampleSuppliers = [
            {
                code: "SUP001",
                name: "Premium Goods Ltd",
                address: "123 Business District, Muscat, Oman",
                contact: "John Smith",
                email: "john@premiumgoods.com",
                phone: "+968 1234 5678",
                category: "Electronics",
                taxId: "TAX001234567"
            },
            {
                code: "SUP002",
                name: "Tech Solutions Inc",
                address: "456 Technology Park, Salalah, Oman",
                contact: "Jane Doe",
                email: "jane@techsolutions.com",
                phone: "+968 2345 6789",
                category: "Technology",
                taxId: "TAX001234568"
            },
            {
                code: "SUP003",
                name: "Office Supplies Co",
                address: "789 Commercial Center, Nizwa, Oman",
                contact: "Ahmed Al-Rashid",
                email: "ahmed@officesupplies.om",
                phone: "+968 3456 7890",
                category: "Office",
                taxId: "TAX001234569"
            },
            {
                code: "SUP004",
                name: "Industrial Equipment Ltd",
                address: "321 Industrial Zone, Sohar, Oman",
                contact: "Sarah Johnson",
                email: "sarah@industrial.om",
                phone: "+968 4567 8901",
                category: "Industrial",
                taxId: "TAX001234570"
            }
        ];

        // Show dropdown on focus
        supplierInput.addEventListener('focus', function() {
            if (this.value.length >= 2) {
                showSupplierDropdown();
            }
        });

        // Search suppliers as user types
        supplierInput.addEventListener('input', function() {
            const query = this.value.toLowerCase();
            if (query.length >= 2) {
                searchSuppliers(query);
                showSupplierDropdown();
            } else {
                hideSupplierDropdown();
            }
        });

        // Search within dropdown
        if (supplierSearchInput) {
            supplierSearchInput.addEventListener('input', function() {
                const query = this.value.toLowerCase();
                searchSuppliers(query);
            });
        }

        // Clear search
        if (clearSupplierSearch) {
            clearSupplierSearch.addEventListener('click', function() {
                if (supplierSearchInput) supplierSearchInput.value = '';
                searchSuppliers('');
            });
        }

        // Hide dropdown when clicking outside
        document.addEventListener('click', function(e) {
            if (!e.target.closest('.supplier-search-container')) {
                hideSupplierDropdown();
            }
        });

        // Populate supplier list
        function searchSuppliers(query) {
            const filteredSuppliers = sampleSuppliers.filter(supplier =>
                supplier.name.toLowerCase().includes(query) ||
                supplier.code.toLowerCase().includes(query) ||
                supplier.contact.toLowerCase().includes(query)
            );

            supplierList.innerHTML = '';
            filteredSuppliers.forEach(supplier => {
                const option = document.createElement('div');
                option.className = 'supplier-option';
                option.innerHTML = `
                    <div class="supplier-info">
                        <div class="supplier-name">${supplier.name}</div>
                        <div class="supplier-code">${supplier.code}</div>
                    </div>
                    <div class="supplier-contact">${supplier.contact}</div>
                `;

                option.addEventListener('click', function() {
                    selectSupplier(supplier);
                    hideSupplierDropdown();
                });

                supplierList.appendChild(option);
            });
        }

        function showSupplierDropdown() {
            supplierDropdown.style.display = 'block';
        }

        function hideSupplierDropdown() {
            supplierDropdown.style.display = 'none';
        }

        function selectSupplier(supplier) {
            supplierInput.value = supplier.name;
            const supplierCode = formElement.querySelector('#supplierCode');
            const supplierContact = formElement.querySelector('#supplierContact');
            const supplierPhone = formElement.querySelector('#supplierPhone');
            const billingAddress = formElement.querySelector('#billingAddress');
            const shippingAddress = formElement.querySelector('#shippingAddress');
            const supplierEmail = formElement.querySelector('#supplierEmail');
            const supplierTaxId = formElement.querySelector('#supplierTaxId');

            if (supplierCode) supplierCode.value = supplier.code;
            if (supplierContact) supplierContact.value = supplier.contact;
            if (supplierPhone) supplierPhone.value = supplier.phone;
            if (billingAddress) billingAddress.value = supplier.address;
            if (shippingAddress) shippingAddress.value = supplier.address;
            if (supplierEmail) supplierEmail.value = supplier.email;
            if (supplierTaxId) supplierTaxId.value = supplier.taxId;
        }
    },

    // Initialize search and filter functionality
    initializeSearchAndFilter(formElement) {
        const itemSearch = formElement.querySelector('#itemSearch');
        const categoryFilter = formElement.querySelector('#categoryFilter');
        const statusFilter = formElement.querySelector('#statusFilter');
        const clearFilters = formElement.querySelector('#clearFilters');

        if (itemSearch) {
            itemSearch.addEventListener('input', () => this.filterTable(formElement));
        }
        if (categoryFilter) {
            categoryFilter.addEventListener('change', () => this.filterTable(formElement));
        }
        if (statusFilter) {
            statusFilter.addEventListener('change', () => this.filterTable(formElement));
        }
        if (clearFilters) {
            clearFilters.addEventListener('click', () => this.clearFilters(formElement));
        }
    },

    // Initialize scanner mode
    initializeScannerMode(formElement) {
        const toggleScanner = formElement.querySelector('#toggleScanner');
        const scannerIndicator = formElement.querySelector('#scannerIndicator');
        const itemSearch = formElement.querySelector('#itemSearch');

        if (!toggleScanner) return;

        let scannerMode = false;
        let scannerBuffer = '';
        let scannerTimeout;

        toggleScanner.addEventListener('click', function() {
            scannerMode = !scannerMode;
            const scannerBtn = toggleScanner;
            const indicator = scannerIndicator;
            const searchInput = itemSearch;

            if (scannerMode) {
                scannerBtn.classList.add('active');
                if (indicator) indicator.style.display = 'block';
                if (searchInput) searchInput.placeholder = 'Scan barcode... (Scanner Active)';
                if (searchInput) searchInput.focus();
            } else {
                scannerBtn.classList.remove('active');
                if (indicator) indicator.style.display = 'none';
                if (searchInput) searchInput.placeholder = 'Search by item code, description, or scan barcode...';
            }
        });

        if (itemSearch) {
            itemSearch.addEventListener('keydown', function(e) {
                if (!scannerMode) return;

                // Clear the buffer if enough time has passed since the last character
                clearTimeout(scannerTimeout);
                scannerTimeout = setTimeout(() => {
                    scannerBuffer = '';
                }, 100);

                // If Enter key is pressed, process the scanned barcode
                if (e.key === 'Enter') {
                    e.preventDefault();

                    if (scannerBuffer) {
                        // In a real application, this would look up the product by barcode
                        // For demo purposes, we'll just add a new row with the scanned code
                        this.addRowFromBarcode(formElement, scannerBuffer);
                        scannerBuffer = '';
                        itemSearch.value = '';
                    }
                } else if (e.key.length === 1) {
                    // Add character to buffer
                    scannerBuffer += e.key;
                }
            });
        }
    },

    // Enhanced inline editing functionality
    initializeInlineEditing(formElement) {
        const editableCells = formElement.querySelectorAll('.inline-edit-cell');
        const module = this; // Capture module reference

        editableCells.forEach(cell => {
            cell.addEventListener('focus', function() {
                this.classList.add('editing');
            });

            cell.addEventListener('blur', function() {
                this.classList.remove('editing');
                module.recalculateAll(formElement);
            });

            cell.addEventListener('keydown', function(e) {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    this.blur();
                }
            });
        });
    },

    // Bind toolbar buttons
    bindToolbarButtons(formElement) {
        const submitBtn = formElement.querySelector('#submitBtn');
        const approveBtn = formElement.querySelector('#approveBtn');
        const saveBtn = formElement.querySelector('#saveBtn');
        const importPRBtn = formElement.querySelector('#importPRBtn');
        const recalcBtn = formElement.querySelector('#recalcBtn');
        const clearBtn = formElement.querySelector('#clearBtn');
        const printBtn = formElement.querySelector('#printBtn');

        if (submitBtn) {
            submitBtn.addEventListener('click', () => this.submitForApproval(formElement));
        }
        if (approveBtn) {
            approveBtn.addEventListener('click', () => this.approveOrderForm(formElement));
        }
        if (saveBtn) {
            saveBtn.addEventListener('click', () => this.saveForm(formElement));
        }
        if (importPRBtn) {
            importPRBtn.addEventListener('click', () => this.importFromPR(formElement));
        }
        if (recalcBtn) {
            recalcBtn.addEventListener('click', () => this.recalculateAll(formElement));
        }
        if (clearBtn) {
            clearBtn.addEventListener('click', () => this.clearForm(formElement));
        }
        if (printBtn) {
            printBtn.addEventListener('click', () => this.printForm(formElement));
        }
    },

    // Add new row to the table
    addRow(formElement) {
        if (!formElement) {
            // If called from global context, find the active form window
            const formWindows = document.querySelectorAll('[id*="purchase-order-form-window"]');
            if (formWindows.length > 0) {
                formElement = formWindows[0];
            } else {
                return;
            }
        }

        const tbody = formElement.querySelector('#tableBody');
        if (!tbody) return;

        const rowCount = tbody.rows.length + 1;
        const row = tbody.insertRow();

        row.innerHTML = `
            <td class="row-num center">${rowCount.toString().padStart(2, '0')}</td>
            <td class="inline-edit-cell item-code" contenteditable="true" data-field="item-code">ITEM${rowCount.toString().padStart(3, '0')}<span class="edit-indicator"><i class="fas fa-edit"></i></span></td>
            <td class="inline-edit-cell description" contenteditable="true" data-field="description">New Item<span class="edit-indicator"><i class="fas fa-edit"></i></span></td>
            <td contenteditable="true" class="center qty">1</td>
            <td class="center uom">PCS</td>
            <td class="right unit-price">0.00</td>
            <td class="right discount">0.00</td>
            <td>
                <select class="form-select status">
                    <option value="Pending" selected>Pending</option>
                    <option value="Ordered">Ordered</option>
                    <option value="Shipped">Shipped</option>
                    <option value="Delivered">Delivered</option>
                </select>
            </td>
            <td class="right line-total">0.00</td>
            <td class="center">
                <button class="btn-sm btn-danger" onclick="purchaseModule.deleteRow(this)" title="Delete">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;

        // Add event listeners to the new row
        row.querySelectorAll('td[contenteditable="true"]').forEach(cell => {
            cell.addEventListener('blur', () => {
                this.recalculateAll(formElement);
            });
        });

        row.querySelector('.status').addEventListener('change', () => this.filterTable(formElement));

        this.recalculateAll(formElement);
    },

    // Delete row from table
    deleteRow(button) {
        if (confirm('Are you sure you want to delete this order item?')) {
            const row = button.closest('tr');
            const formElement = button.closest('[id*="purchase-order-form-window"]');
            row.remove();
            this.renumberRows(formElement);
            this.recalculateAll(formElement);
        }
    },

    // Renumber rows after deletion
    renumberRows(formElement) {
        const rows = formElement.querySelectorAll('#tableBody tr');
        rows.forEach((row, index) => {
            const rowNumCell = row.querySelector('.row-num');
            if (rowNumCell) {
                rowNumCell.textContent = (index + 1).toString().padStart(2, '0');
            }
        });
    },

    // Recalculate all row totals and summary
    recalculateAll(formElement) {
        const rows = formElement.querySelectorAll('#tableBody tr');
        let subtotal = 0;
        let totalDiscount = 0;
        let totalTax = 0;
        let totalItems = 0;
        let totalQty = 0;

        rows.forEach(row => {
            const qty = parseFloat(row.querySelector('.qty')?.textContent) || 0;
            const unitPrice = parseFloat(row.querySelector('.unit-price')?.textContent) || 0;
            const discountPercent = parseFloat(row.querySelector('.discount')?.textContent) || 0;

            const lineSubtotal = qty * unitPrice;
            const lineDiscount = lineSubtotal * (discountPercent / 100);
            const lineTotal = lineSubtotal - lineDiscount;

            // Update line total
            const lineTotalCell = row.querySelector('.line-total');
            if (lineTotalCell) {
                lineTotalCell.textContent = lineTotal.toFixed(2);
            }

            // Add to totals
            subtotal += lineSubtotal;
            totalDiscount += lineDiscount;
            totalItems += 1;
            totalQty += qty;
        });

        // Calculate tax (5% on subtotal after discount)
        const taxableAmount = subtotal - totalDiscount;
        totalTax = taxableAmount * 0.05;
        const shipping = 25.00; // Fixed shipping cost
        const grandTotal = taxableAmount + totalTax + shipping;
        const avgValue = totalItems > 0 ? taxableAmount / totalItems : 0;

        // Update summary
        this.updateSummaryField(formElement, '#subtotal', 'OMR ' + subtotal.toFixed(2));
        this.updateSummaryField(formElement, '#discount', 'OMR ' + totalDiscount.toFixed(2));
        this.updateSummaryField(formElement, '#tax', 'OMR ' + totalTax.toFixed(2));
        this.updateSummaryField(formElement, '#shipping', 'OMR ' + shipping.toFixed(2));
        this.updateSummaryField(formElement, '#grandTotal', 'OMR ' + grandTotal.toFixed(2));

        // Update statistics
        this.updateSummaryField(formElement, '#itemCount', totalItems);
        this.updateSummaryField(formElement, '#totalQty', totalQty);
        this.updateSummaryField(formElement, '#avgValue', 'OMR ' + avgValue.toFixed(2));
    },

    // Update summary field
    updateSummaryField(formElement, selector, value) {
        const element = formElement.querySelector(selector);
        if (element) {
            element.textContent = value;
        }
    },

    // Filter table based on search and filter criteria
    filterTable(formElement) {
        const itemSearch = formElement.querySelector('#itemSearch');
        const categoryFilter = formElement.querySelector('#categoryFilter');
        const statusFilter = formElement.querySelector('#statusFilter');

        const searchText = itemSearch ? itemSearch.value.toLowerCase() : '';
        const categoryValue = categoryFilter ? categoryFilter.value : '';
        const statusValue = statusFilter ? statusFilter.value : '';

        const rows = formElement.querySelectorAll('#tableBody tr');

        rows.forEach(row => {
            const itemCode = row.querySelector('.item-code')?.textContent.toLowerCase() || '';
            const description = row.querySelector('.description')?.textContent.toLowerCase() || '';
            const status = row.querySelector('.status')?.value || '';

            const matchesSearch = !searchText ||
                itemCode.includes(searchText) ||
                description.includes(searchText);

            const matchesStatus = !statusValue || status === statusValue;

            if (matchesSearch && matchesStatus) {
                row.style.display = '';
            } else {
                row.style.display = 'none';
            }
        });
    },

    // Clear all filters
    clearFilters(formElement) {
        const itemSearch = formElement.querySelector('#itemSearch');
        const categoryFilter = formElement.querySelector('#categoryFilter');
        const statusFilter = formElement.querySelector('#statusFilter');

        if (itemSearch) itemSearch.value = '';
        if (categoryFilter) categoryFilter.value = '';
        if (statusFilter) statusFilter.value = '';

        this.filterTable(formElement);
    },

    // Add a new row from scanned barcode
    addRowFromBarcode(formElement, barcode) {
        // In a real application, this would fetch product details from a database
        // For demo, we'll simulate a product lookup
        const product = {
            code: barcode,
            description: `Scanned Product (${barcode})`,
            price: Math.random() * 100 + 10
        };

        const tbody = formElement.querySelector('#tableBody');
        if (!tbody) return;

        const rowCount = tbody.rows.length + 1;
        const row = tbody.insertRow();

        row.innerHTML = `
            <td class="row-num center">${rowCount.toString().padStart(2, '0')}</td>
            <td class="inline-edit-cell item-code" contenteditable="true" data-field="item-code">${product.code}<span class="edit-indicator"><i class="fas fa-edit"></i></span></td>
            <td class="inline-edit-cell description" contenteditable="true" data-field="description">${product.description}<span class="edit-indicator"><i class="fas fa-edit"></i></span></td>
            <td contenteditable="true" class="center qty">1</td>
            <td class="center uom">PCS</td>
            <td class="right unit-price">${product.price.toFixed(2)}</td>
            <td class="right discount">0.00</td>
            <td>
                <select class="form-select status">
                    <option value="Pending" selected>Pending</option>
                    <option value="Ordered">Ordered</option>
                    <option value="Shipped">Shipped</option>
                    <option value="Delivered">Delivered</option>
                </select>
            </td>
            <td class="right line-total">${product.price.toFixed(2)}</td>
            <td class="center">
                <button class="btn-sm btn-danger" onclick="purchaseModule.deleteRow(this)" title="Delete">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;

        // Add event listeners to the new row
        row.querySelectorAll('td[contenteditable="true"]').forEach(cell => {
            cell.addEventListener('blur', () => {
                this.recalculateAll(formElement);
            });
        });

        this.recalculateAll(formElement);

        // Show success message
        HoorERP.showNotification(`Product ${product.code} added from scanner`, 'success');
    },

    // Format date for display
    formatDate(date) {
        const options = { day: '2-digit', month: 'short', year: 'numeric' };
        return date.toLocaleDateString('en-GB', options);
    },

    // Toolbar button handlers
    submitForApproval(formElement) {
        if (confirm('Submit this Purchase Order for approval?')) {
            const orderStatus = formElement.querySelector('#orderStatus');
            if (orderStatus) {
                orderStatus.textContent = 'SUBMITTED';
                orderStatus.className = 'status-badge';
            }
            const submitBtn = formElement.querySelector('#submitBtn');
            const approveBtn = formElement.querySelector('#approveBtn');
            if (submitBtn) submitBtn.style.display = 'none';
            if (approveBtn) approveBtn.style.display = 'inline-block';
            this.updateWorkflowStatus(formElement);
            HoorERP.showNotification('Purchase Order submitted for approval successfully!', 'success');
        }
    },

    approveOrderForm(formElement) {
        if (confirm('Approve this Purchase Order?')) {
            const orderStatus = formElement.querySelector('#orderStatus');
            if (orderStatus) {
                orderStatus.textContent = 'APPROVED';
                orderStatus.className = 'status-badge approved';
            }
            const approveBtn = formElement.querySelector('#approveBtn');
            if (approveBtn) approveBtn.style.display = 'none';
            this.updateWorkflowStatus(formElement);
            HoorERP.showNotification('Purchase Order approved successfully!', 'success');
        }
    },

    saveForm(formElement) {
        HoorERP.showNotification('Purchase Order saved successfully!', 'success');
    },

    importFromPR(formElement) {
        // Simulate importing data from PR
        HoorERP.showNotification('Importing data from Purchase Request PR-2025-00123...', 'info');
        // In a real application, this would fetch data from the PR and populate the form
    },

    clearForm(formElement) {
        if (confirm('Are you sure you want to clear the draft?')) {
            // Reset form fields
            const inputs = formElement.querySelectorAll('input, textarea, select');
            inputs.forEach(input => {
                if (input.type === 'date') {
                    if (input.id === 'orderDate') input.value = '2025-09-25';
                    else if (input.id === 'requiredDate') input.value = '2025-10-15';
                } else if (input.tagName === 'SELECT') {
                    input.selectedIndex = 0;
                } else {
                    input.value = '';
                }
            });

            // Clear table
            const tbody = formElement.querySelector('#tableBody');
            if (tbody) {
                tbody.innerHTML = '';
                this.addRow(formElement); // Add one empty row
            }

            this.recalculateAll(formElement);
            HoorERP.showNotification('Form cleared successfully', 'info');
        }
    },

    printForm(formElement) {
        window.print();
    },

    // Initialize PR search and filter functionality
    initializePRSearchAndFilter(formElement) {
        const itemSearch = formElement.querySelector('#itemSearch');
        const categoryFilter = formElement.querySelector('#categoryFilter');
        const priorityFilter = formElement.querySelector('#priorityFilter');
        const clearFilters = formElement.querySelector('#clearFilters');

        if (itemSearch) {
            itemSearch.addEventListener('input', () => this.filterPRTable(formElement));
        }
        if (categoryFilter) {
            categoryFilter.addEventListener('change', () => this.filterPRTable(formElement));
        }
        if (priorityFilter) {
            priorityFilter.addEventListener('change', () => this.filterPRTable(formElement));
        }
        if (clearFilters) {
            clearFilters.addEventListener('click', () => this.clearPRFilters(formElement));
        }
    },

    // Recalculate all PR row totals and summary
    recalculatePRAll(formElement) {
        const rows = formElement.querySelectorAll('#tableBody tr');
        let subtotal = 0;
        let totalTax = 0;
        let totalItems = 0;
        let totalQty = 0;

        rows.forEach(row => {
            const qty = parseFloat(row.querySelector('.qty')?.textContent) || 0;
            const estPrice = parseFloat(row.querySelector('.est-price')?.textContent) || 0;
            const lineTotal = qty * estPrice;

            // Update line total
            const lineTotalCell = row.querySelector('.line-total');
            if (lineTotalCell) {
                lineTotalCell.textContent = lineTotal.toFixed(2);
            }

            // Add to totals
            subtotal += lineTotal;
            totalItems += 1;
            totalQty += qty;
        });

        // Calculate tax (5%)
        totalTax = subtotal * 0.05;
        const grandTotal = subtotal + totalTax;
        const avgValue = totalItems > 0 ? subtotal / totalItems : 0;

        // Update summary
        this.updateSummaryField(formElement, '#subtotal', 'OMR ' + subtotal.toFixed(2));
        this.updateSummaryField(formElement, '#tax', 'OMR ' + totalTax.toFixed(2));
        this.updateSummaryField(formElement, '#grandTotal', 'OMR ' + grandTotal.toFixed(2));

        // Update statistics
        this.updateSummaryField(formElement, '#itemCount', totalItems);
        this.updateSummaryField(formElement, '#totalQty', totalQty);
        this.updateSummaryField(formElement, '#avgValue', 'OMR ' + avgValue.toFixed(2));
    },

    // Bind PR toolbar buttons
    bindPRToolbarButtons(formElement) {
        const submitBtn = formElement.querySelector('#submitBtn');
        const convertToPOBtn = formElement.querySelector('#convertToPOBtn');
        const saveBtn = formElement.querySelector('#saveBtn');
        const importBtn = formElement.querySelector('#importBtn');
        const recalcBtn = formElement.querySelector('#recalcBtn');
        const clearBtn = formElement.querySelector('#clearBtn');
        const printBtn = formElement.querySelector('#printBtn');

        if (submitBtn) {
            submitBtn.addEventListener('click', () => this.submitPRForApproval(formElement));
        }
        if (convertToPOBtn) {
            convertToPOBtn.addEventListener('click', () => this.convertPRToPO(formElement));
        }
        if (saveBtn) {
            saveBtn.addEventListener('click', () => this.savePRForm(formElement));
        }
        if (importBtn) {
            importBtn.addEventListener('click', () => this.importPRTemplate(formElement));
        }
        if (recalcBtn) {
            recalcBtn.addEventListener('click', () => this.recalculatePRAll(formElement));
        }
        if (clearBtn) {
            clearBtn.addEventListener('click', () => this.clearPRForm(formElement));
        }
        if (printBtn) {
            printBtn.addEventListener('click', () => this.printPRForm(formElement));
        }
    },

    // Add new PR row to the table
    addPRRow(formElement) {
        if (!formElement) {
            // If called from global context, find the active form window
            const formWindows = document.querySelectorAll('[id*="purchase-request-form-window"]');
            if (formWindows.length > 0) {
                formElement = formWindows[0];
            } else {
                return;
            }
        }

        const tbody = formElement.querySelector('#tableBody');
        if (!tbody) return;

        const rowCount = tbody.rows.length + 1;
        const row = tbody.insertRow();

        row.innerHTML = `
            <td class="row-num center">${rowCount.toString().padStart(2, '0')}</td>
            <td class="inline-edit-cell item-code" contenteditable="true" data-field="item-code">ITEM${rowCount.toString().padStart(3, '0')}<span class="edit-indicator"><i class="fas fa-edit"></i></span></td>
            <td class="inline-edit-cell description" contenteditable="true" data-field="description">New Item<span class="edit-indicator"><i class="fas fa-edit"></i></span></td>
            <td contenteditable="true" class="center qty">1</td>
            <td class="center uom">PCS</td>
            <td class="right est-price">0.00</td>
            <td>
                <select class="form-select priority">
                    <option value="Low">Low</option>
                    <option value="Medium" selected>Medium</option>
                    <option value="High">High</option>
                    <option value="Urgent">Urgent</option>
                </select>
            </td>
            <td class="inline-edit-cell specifications" contenteditable="true" data-field="specifications">Specifications<span class="edit-indicator"><i class="fas fa-edit"></i></span></td>
            <td class="right line-total">0.00</td>
            <td class="center">
                <button class="btn-sm btn-danger" onclick="purchaseModule.deletePRRow(this)" title="Delete">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;

        // Add event listeners to the new row
        row.querySelectorAll('td[contenteditable="true"]').forEach(cell => {
            cell.addEventListener('blur', () => {
                this.recalculatePRAll(formElement);
            });
        });

        row.querySelector('.priority').addEventListener('change', () => this.filterPRTable(formElement));

        this.recalculatePRAll(formElement);
    },

    // Delete PR row from table
    deletePRRow(button) {
        if (confirm('Are you sure you want to delete this request item?')) {
            const row = button.closest('tr');
            const formElement = button.closest('[id*="purchase-request-form-window"]');
            row.remove();
            this.renumberPRRows(formElement);
            this.recalculatePRAll(formElement);
        }
    },

    // Renumber PR rows after deletion
    renumberPRRows(formElement) {
        const rows = formElement.querySelectorAll('#tableBody tr');
        rows.forEach((row, index) => {
            const rowNumCell = row.querySelector('.row-num');
            if (rowNumCell) {
                rowNumCell.textContent = (index + 1).toString().padStart(2, '0');
            }
        });
    },

    // Filter PR table based on search and filter criteria
    filterPRTable(formElement) {
        const itemSearch = formElement.querySelector('#itemSearch');
        const categoryFilter = formElement.querySelector('#categoryFilter');
        const priorityFilter = formElement.querySelector('#priorityFilter');

        const searchText = itemSearch ? itemSearch.value.toLowerCase() : '';
        const categoryValue = categoryFilter ? categoryFilter.value : '';
        const priorityValue = priorityFilter ? priorityFilter.value : '';

        const rows = formElement.querySelectorAll('#tableBody tr');

        rows.forEach(row => {
            const itemCode = row.querySelector('.item-code')?.textContent.toLowerCase() || '';
            const description = row.querySelector('.description')?.textContent.toLowerCase() || '';
            const priority = row.querySelector('.priority')?.value || '';

            const matchesSearch = !searchText ||
                itemCode.includes(searchText) ||
                description.includes(searchText);

            const matchesPriority = !priorityValue || priority === priorityValue;

            if (matchesSearch && matchesPriority) {
                row.style.display = '';
            } else {
                row.style.display = 'none';
            }
        });
    },

    // Clear PR filters
    clearPRFilters(formElement) {
        const itemSearch = formElement.querySelector('#itemSearch');
        const categoryFilter = formElement.querySelector('#categoryFilter');
        const priorityFilter = formElement.querySelector('#priorityFilter');

        if (itemSearch) itemSearch.value = '';
        if (categoryFilter) categoryFilter.value = '';
        if (priorityFilter) priorityFilter.value = '';

        this.filterPRTable(formElement);
    },

    // PR toolbar button handlers
    submitPRForApproval(formElement) {
        if (confirm('Submit this Purchase Request for approval?')) {
            HoorERP.showNotification('Purchase Request submitted for approval successfully!', 'success');
        }
    },

    convertPRToPO(formElement) {
        if (confirm('Convert this Purchase Request to Purchase Order?')) {
            // In a real application, this would create a PO from the PR data
            this.loadPurchaseOrderForm();
            HoorERP.showNotification('Purchase Request converted to Purchase Order!', 'success');
        }
    },

    savePRForm(formElement) {
        HoorERP.showNotification('Purchase Request saved successfully!', 'success');
    },

    importPRTemplate(formElement) {
        HoorERP.showNotification('Importing template data...', 'info');
    },

    clearPRForm(formElement) {
        if (confirm('Are you sure you want to clear the draft?')) {
            // Reset form fields
            const inputs = formElement.querySelectorAll('input, textarea, select');
            inputs.forEach(input => {
                if (input.type === 'date') {
                    if (input.id === 'requiredDate') input.value = '2025-10-15';
                } else if (input.tagName === 'SELECT') {
                    input.selectedIndex = 0;
                } else {
                    input.value = '';
                }
            });

            // Clear table
            const tbody = formElement.querySelector('#tableBody');
            if (tbody) {
                tbody.innerHTML = '';
                this.addPRRow(formElement); // Add one empty row
            }

            this.recalculatePRAll(formElement);
            HoorERP.showNotification('Form cleared successfully', 'info');
        }
    },

    printPRForm(formElement) {
        window.print();
    },

    // Get Purchase Entry form HTML template
    getPurchaseEntryFormHTML() {
        return `
            <!-- Compact Toolbar -->
            <div class="toolbar">
                <div class="toolbar-group">
                    <button class="btn-tool primary" id="saveBtn" title="Save (Ctrl+S)">
                        <i class="fas fa-save"></i> Save
                    </button>
                    <button class="btn-tool accent" id="submitBtn" title="Submit Entry">
                        <i class="fas fa-paper-plane"></i> Submit
                    </button>
                    <button class="btn-tool success" id="postBtn" title="Post to Ledger">
                        <i class="fas fa-check-circle"></i> Post
                    </button>
                </div>

                <div class="toolbar-group">
                    <button class="btn-tool" id="printBtn" title="Print (Ctrl+P)">
                        <i class="fas fa-print"></i> Print
                    </button>
                    <button class="btn-tool" id="exportPDFBtn" title="Export PDF">
                        <i class="fas fa-file-pdf"></i> PDF
                    </button>
                    <button class="btn-tool" id="exportExcelBtn" title="Export Excel">
                        <i class="fas fa-file-excel"></i> Excel
                    </button>
                </div>

                <div class="toolbar-group">
                    <button class="btn-tool" id="importGRNBtn" title="Import from GRN">
                        <i class="fas fa-file-import"></i> Import GRN
                    </button>
                    <button class="btn-tool" id="autoJournalBtn" title="Auto Generate Journal">
                        <i class="fas fa-magic"></i> Auto Journal
                    </button>
                    <button class="btn-tool" id="recalcBtn" title="Recalculate (F9)">
                        <i class="fas fa-calculator"></i> Recalc
                    </button>
                </div>

                <div class="toolbar-group">
                    <button class="btn-tool" id="clearBtn" title="Clear Draft">
                        <i class="fas fa-eraser"></i> Clear
                    </button>
                </div>
            </div>

            <!-- Compact Header -->
            <div class="page-header">
                <div class="doc-info">
                    <div class="doc-icon">
                        <i class="fas fa-book"></i>
                    </div>
                    <div>
                        <h1 class="doc-title">Purchase Entry</h1>
                        <p class="doc-subtitle">Accounting Integration</p>
                    </div>
                </div>

                <div></div>

                <div class="doc-meta">
                    <div class="meta-item">
                        <div class="meta-label">Status</div>
                        <div><span class="status-badge" id="entryStatus">DRAFT</span></div>
                    </div>
                    <div class="meta-item">
                        <div class="meta-label">Entry #</div>
                        <div class="meta-value">PE-2025-00789</div>
                    </div>
                    <div class="meta-item">
                        <div class="meta-label">Date</div>
                        <div class="meta-value" id="currentDate">25-Sep-2025</div>
                    </div>
                </div>
            </div>

            <!-- Entry Information -->
            <div class="form-section">
                <div class="section-header" onclick="purchaseModule.toggleSection(this)">
                    <h2 class="section-title"><i class="fas fa-info-circle"></i> Entry Information</h2>
                    <i class="fas fa-chevron-up"></i>
                </div>
                <div class="section-body">
                    <div class="form-row">
                        <div class="form-group">
                            <label class="form-label">Entry Date <span class="required">*</span></label>
                            <input type="date" class="form-control" id="entryDate" value="2025-09-25">
                        </div>
                        <div class="form-group">
                            <label class="form-label">Reference GRN # <span class="required">*</span></label>
                            <input type="text" class="form-control" id="referenceGRN" value="GRN-2025-00456" readonly>
                        </div>
                        <div class="form-group">
                            <label class="form-label">Reference PO #</label>
                            <input type="text" class="form-control" id="referencePO" value="PO-2025-00123" readonly>
                        </div>
                        <div class="form-group">
                            <label class="form-label">Supplier</label>
                            <input type="text" class="form-control" id="supplierName" value="Premium Goods Ltd" readonly>
                        </div>
                    </div>
                    <div class="form-row">
                        <div class="form-group">
                            <label class="form-label">Invoice Number</label>
                            <input type="text" class="form-control" id="invoiceNumber" value="INV-SUP-2025-001">
                        </div>
                        <div class="form-group">
                            <label class="form-label">Invoice Date</label>
                            <input type="date" class="form-control" id="invoiceDate" value="2025-09-25">
                        </div>
                        <div class="form-group">
                            <label class="form-label">Payment Terms</label>
                            <select class="form-select" id="paymentTerms">
                                <option value="Net 30" selected>Net 30</option>
                                <option value="Net 15">Net 15</option>
                                <option value="Net 60">Net 60</option>
                                <option value="COD">Cash on Delivery</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label class="form-label">Due Date</label>
                            <input type="date" class="form-control" id="dueDate" value="2025-10-25" readonly>
                        </div>
                    </div>
                    <div class="form-row">
                        <div class="form-group">
                            <label class="form-label">Description</label>
                            <textarea class="form-control" id="description" placeholder="Purchase entry description">Purchase of computer equipment as per GRN-2025-00456</textarea>
                        </div>
                        <div class="form-group">
                            <label class="form-label">Notes</label>
                            <textarea class="form-control" id="notes" placeholder="Additional notes"></textarea>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Journal Entries Table -->
            <div class="table-container">
                <div class="table-header">
                    <h2 class="section-title">
                        <i class="fas fa-book-open"></i> Journal Entries
                        <span class="journal-badge balanced" id="journalStatus">
                            <i class="fas fa-check-circle"></i> Balanced
                        </span>
                    </h2>
                    <button class="btn-add" onclick="purchaseModule.addPurchaseEntryJournalLine()">
                        <i class="fas fa-plus"></i> Add Line
                    </button>
                </div>

                <div class="table-wrapper">
                    <table class="erp-table" id="journalTable">
                        <thead>
                            <tr>
                                <th class="center" style="width: 40px;">SL</th>
                                <th style="min-width: 120px;">Account Code</th>
                                <th style="min-width: 200px;">Account Name</th>
                                <th style="min-width: 150px;">Description</th>
                                <th class="right" style="width: 100px;">Debit</th>
                                <th class="right" style="width: 100px;">Credit</th>
                                <th class="center" style="width: 80px;">Cost Center</th>
                                <th class="center" style="width: 60px;">Action</th>
                            </tr>
                        </thead>
                        <tbody id="tableBody">
                            <!-- Inventory Debit Entry -->
                            <tr>
                                <td class="row-num center">01</td>
                                <td class="account-code">1300-01</td>
                                <td class="account-name">Inventory - Computer Equipment</td>
                                <td contenteditable="true" class="description">Purchase of laptops and peripherals</td>
                                <td contenteditable="true" class="right debit-amount">1,082.00</td>
                                <td class="right credit-amount">0.00</td>
                                <td class="center">
                                    <select class="form-select cost-center">
                                        <option value="">-</option>
                                        <option value="IT" selected>IT</option>
                                        <option value="Admin">Admin</option>
                                        <option value="Sales">Sales</option>
                                    </select>
                                </td>
                                <td class="center">
                                    <button class="btn-sm btn-danger" onclick="purchaseModule.deletePurchaseEntryRow(this)" title="Delete">
                                        <i class="fas fa-trash"></i>
                                    </button>
                                </td>
                            </tr>
                            <!-- Tax Debit Entry -->
                            <tr>
                                <td class="row-num center">02</td>
                                <td class="account-code">1500-05</td>
                                <td class="account-name">VAT Input Tax</td>
                                <td contenteditable="true" class="description">5% VAT on purchase</td>
                                <td contenteditable="true" class="right debit-amount">54.10</td>
                                <td class="right credit-amount">0.00</td>
                                <td class="center">
                                    <select class="form-select cost-center">
                                        <option value="">-</option>
                                        <option value="IT" selected>IT</option>
                                        <option value="Admin">Admin</option>
                                        <option value="Sales">Sales</option>
                                    </select>
                                </td>
                                <td class="center">
                                    <button class="btn-sm btn-danger" onclick="purchaseModule.deletePurchaseEntryRow(this)" title="Delete">
                                        <i class="fas fa-trash"></i>
                                    </button>
                                </td>
                            </tr>
                            <!-- Accounts Payable Credit Entry -->
                            <tr>
                                <td class="row-num center">03</td>
                                <td class="account-code">2100-01</td>
                                <td class="account-name">Accounts Payable - Suppliers</td>
                                <td contenteditable="true" class="description">Amount payable to Premium Goods Ltd</td>
                                <td class="right debit-amount">0.00</td>
                                <td contenteditable="true" class="right credit-amount">1,136.10</td>
                                <td class="center">
                                    <select class="form-select cost-center">
                                        <option value="">-</option>
                                        <option value="IT" selected>IT</option>
                                        <option value="Admin">Admin</option>
                                        <option value="Sales">Sales</option>
                                    </select>
                                </td>
                                <td class="center">
                                    <button class="btn-sm btn-danger" onclick="purchaseModule.deletePurchaseEntryRow(this)" title="Delete">
                                        <i class="fas fa-trash"></i>
                                    </button>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- Journal Summary -->
            <div class="journal-summary">
                <div class="summary-grid">
                    <div class="summary-card debit">
                        <div class="summary-label"><i class="fas fa-plus-circle"></i> Total Debit</div>
                        <div class="summary-value" id="totalDebit">OMR 1,136.10</div>
                    </div>
                    <div class="summary-card credit">
                        <div class="summary-label"><i class="fas fa-minus-circle"></i> Total Credit</div>
                        <div class="summary-value" id="totalCredit">OMR 1,136.10</div>
                    </div>
                    <div class="summary-card difference balanced">
                        <div class="summary-label"><i class="fas fa-equals"></i> Difference</div>
                        <div class="summary-value" id="difference">OMR 0.00</div>
                    </div>
                </div>
            </div>
        `;
    },

    // Get Purchase Return form HTML template
    getPurchaseReturnFormHTML() {
        return `
            <!-- Compact Toolbar -->
            <div class="toolbar">
                <div class="toolbar-group">
                    <button class="btn-tool primary" id="saveBtn" title="Save (Ctrl+S)">
                        <i class="fas fa-save"></i> Save
                    </button>
                    <button class="btn-tool accent" id="submitBtn" title="Submit">
                        <i class="fas fa-paper-plane"></i> Submit
                    </button>
                    <button class="btn-tool success" id="creditNoteBtn" title="Generate Credit Note">
                        <i class="fas fa-file-invoice"></i> Credit Note
                    </button>
                </div>

                <div class="toolbar-group">
                    <button class="btn-tool" id="printBtn" title="Print (Ctrl+P)">
                        <i class="fas fa-print"></i> Print
                    </button>
                    <button class="btn-tool" id="exportPDFBtn" title="Export PDF">
                        <i class="fas fa-file-pdf"></i> PDF
                    </button>
                    <button class="btn-tool" id="exportExcelBtn" title="Export Excel">
                        <i class="fas fa-file-excel"></i> Excel
                    </button>
                </div>

                <div class="toolbar-group">
                    <button class="btn-tool" id="importBtn" title="Import from Invoice">
                        <i class="fas fa-file-import"></i> Import
                    </button>
                    <button class="btn-tool" id="recalcBtn" title="Recalculate (F9)">
                        <i class="fas fa-calculator"></i> Recalc
                    </button>
                </div>

                <div class="toolbar-group">
                    <button class="btn-tool" id="clearBtn" title="Clear Draft">
                        <i class="fas fa-eraser"></i> Clear
                    </button>
                </div>
            </div>

            <!-- Compact Header -->
            <div class="page-header">
                <div class="doc-info">
                    <div class="doc-icon">
                        <i class="fas fa-undo-alt"></i>
                    </div>
                    <div>
                        <h1 class="doc-title">Purchase Return</h1>
                        <p class="doc-subtitle">Enterprise Solutions</p>
                    </div>
                </div>

                <div></div>

                <div class="doc-meta">
                    <div class="meta-item">
                        <div class="meta-label">Status</div>
                        <div><span class="status-badge" id="returnStatus">DRAFT</span></div>
                    </div>
                    <div class="meta-item">
                        <div class="meta-label">Return #</div>
                        <div class="meta-value">PR-2025-00981</div>
                    </div>
                    <div class="meta-item">
                        <div class="meta-label">Date</div>
                        <div class="meta-value" id="currentDate">25-Sep-2025</div>
                    </div>
                </div>
            </div>

            <!-- Supplier Information -->
            <div class="form-section">
                <div class="section-header" onclick="purchaseModule.toggleSection(this)">
                    <h2 class="section-title"><i class="fas fa-building"></i> Supplier Information</h2>
                    <i class="fas fa-chevron-up"></i>
                </div>
                <div class="section-body">
                    <div class="form-row">
                        <div class="form-group">
                            <label class="form-label">Supplier <span class="required">*</span></label>
                            <div class="supplier-search-container">
                                <input type="text" class="form-control" id="supplierName" placeholder="Type to search suppliers..." autocomplete="off">
                                <div class="supplier-dropdown" id="supplierDropdown" style="display: none;">
                                    <div class="supplier-search-header">
                                        <input type="text" class="form-control" id="supplierSearchInput" placeholder="Search suppliers..." autocomplete="off">
                                        <button class="btn btn-tool" id="clearSupplierSearch">
                                            <i class="fas fa-times"></i>
                                        </button>
                                    </div>
                                    <div class="supplier-list" id="supplierList">
                                        <!-- Supplier options will be populated here -->
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="form-group">
                            <label class="form-label">Supplier Code</label>
                            <input type="text" class="form-control" id="supplierCode" readonly>
                        </div>
                        <div class="form-group">
                            <label class="form-label">Contact Person</label>
                            <input type="text" class="form-control" id="supplierContact">
                        </div>
                        <div class="form-group">
                            <label class="form-label">Phone</label>
                            <input type="text" class="form-control" id="supplierPhone">
                        </div>
                    </div>
                    <div class="form-row">
                        <div class="form-group">
                            <label class="form-label">Address</label>
                            <textarea class="form-control" id="supplierAddress"></textarea>
                        </div>
                        <div class="form-group">
                            <label class="form-label">Email</label>
                            <input type="email" class="form-control" id="supplierEmail">
                        </div>
                    </div>
                </div>
            </div>

            <!-- Return Details -->
            <div class="form-section">
                <div class="section-header" onclick="purchaseModule.toggleSection(this)">
                    <h2 class="section-title"><i class="fas fa-calendar"></i> Return Details</h2>
                    <i class="fas fa-chevron-up"></i>
                </div>
                <div class="section-body">
                    <div class="form-row">
                        <div class="form-group">
                            <label class="form-label">Return Date <span class="required">*</span></label>
                            <input type="date" class="form-control" id="returnDate" value="2025-09-25">
                        </div>
                        <div class="form-group">
                            <label class="form-label">Original Invoice #</label>
                            <input type="text" class="form-control" id="originalInvoice" placeholder="INV-2025-00123">
                        </div>
                        <div class="form-group">
                            <label class="form-label">Return Type <span class="required">*</span></label>
                            <select class="form-select" id="returnType">
                                <option value="Full Return" selected>Full Return</option>
                                <option value="Partial Return">Partial Return</option>
                                <option value="Exchange">Exchange</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label class="form-label">Credit Terms</label>
                            <select class="form-select" id="creditTerms">
                                <option value="Credit Note" selected>Credit Note</option>
                                <option value="Refund">Refund</option>
                                <option value="Replacement">Replacement</option>
                            </select>
                        </div>
                    </div>
                    <div class="form-row">
                        <div class="form-group">
                            <label class="form-label">Return Reason</label>
                            <textarea class="form-control" id="returnReason" placeholder="Reason for return"></textarea>
                        </div>
                        <div class="form-group">
                            <label class="form-label">Notes/Instructions</label>
                            <textarea class="form-control" id="returnNotes" placeholder="Special instructions"></textarea>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Return Items Table -->
            <div class="table-container">
                <div class="table-header">
                    <h2 class="section-title"><i class="fas fa-list"></i> Return Items</h2>
                            <button class="btn-add" onclick="purchaseModule.addPRReturnRow()"> <!-- eslint-disable-line no-undef -->
                                <i class="fas fa-plus"></i> Add Item
                            </button>
                </div>

                <!-- Search and Filter Bar -->
                <div class="search-filter-bar">
                    <div class="search-box">
                        <i class="fas fa-search"></i>
                        <input type="text" id="itemSearch" placeholder="Search by item code, description, or scan barcode..." autocomplete="off">
                    </div>

                    <div class="filter-group">
                        <select id="reasonFilter" class="filter-select">
                            <option value="">All Reasons</option>
                            <option value="damaged">Damaged</option>
                            <option value="wrong">Wrong Item</option>
                            <option value="expired">Expired</option>
                            <option value="other">Other</option>
                        </select>

                        <select id="conditionFilter" class="filter-select">
                            <option value="">All Conditions</option>
                            <option value="good">Good</option>
                            <option value="damaged">Damaged</option>
                            <option value="opened">Opened/Used</option>
                            <option value="defective">Defective</option>
                        </select>

                        <button id="clearFilters" class="btn-tool">
                            <i class="fas fa-times"></i> Clear
                        </button>
                    </div>

                    <div class="scanner-controls">
                        <button id="toggleScanner" class="btn-scanner">
                            <i class="fas fa-barcode"></i> Scanner Mode
                        </button>
                        <div id="scannerIndicator" class="scanner-indicator" style="display: none;"></div>
                    </div>
                </div>

                <div class="table-wrapper">
                    <table class="erp-table" id="returnTable">
                        <thead>
                            <tr>
                                <th class="center" style="width: 40px;">SL</th>
                                <th style="min-width: 100px;">Item Code</th>
                                <th style="min-width: 200px;">Description</th>
                                <th class="center" style="width: 80px;">Orig Qty</th>
                                <th class="center" style="width: 80px;">Ret Qty</th>
                                <th class="center" style="width: 60px;">UoM</th>
                                <th class="right" style="width: 90px;">Unit Price</th>
                                <th style="min-width: 120px;">Return Reason</th>
                                <th style="min-width: 120px;">Condition</th>
                                <th class="right" style="width: 100px;">Line Total</th>
                                <th class="center" style="width: 60px;">Action</th>
                            </tr>
                        </thead>
                        <tbody id="tableBody">
                            <tr>
                                <td class="row-num center">01</td>
                                <td class="inline-edit-cell item-code" contenteditable="true" data-field="item-code">LAPTOP001<span class="edit-indicator"><i class="fas fa-edit"></i></span></td>
                                <td class="inline-edit-cell description" contenteditable="true" data-field="description">Dell Laptop Core i5<span class="edit-indicator"><i class="fas fa-edit"></i></span></td>
                                <td class="center orig-qty">2</td>
                                <td contenteditable="true" class="center return-qty">1</td>
                                <td class="center uom">PCS</td>
                                <td class="right unit-price">450.00</td>
                                <td>
                                    <select class="form-select return-reason">
                                        <option value="damaged">Damaged</option>
                                        <option value="wrong">Wrong Item</option>
                                        <option value="expired">Expired</option>
                                        <option value="other" selected>Other</option>
                                    </select>
                                </td>
                                <td>
                                    <select class="form-select condition">
                                        <option value="good">Good</option>
                                        <option value="damaged" selected>Damaged</option>
                                        <option value="opened">Opened/Used</option>
                                        <option value="defective">Defective</option>
                                    </select>
                                </td>
                                <td class="right line-total">450.00</td>
                                <td class="center">
                                    <button class="btn-sm btn-danger" onclick="purchaseModule.deletePRReturnRow(this)" title="Delete">
                                        <i class="fas fa-trash"></i>
                                    </button>
                                </td>
                            </tr>
                            <tr>
                                <td class="row-num center">02</td>
                                <td class="inline-edit-cell item-code" contenteditable="true" data-field="item-code">MOUSE001<span class="edit-indicator"><i class="fas fa-edit"></i></span></td>
                                <td class="inline-edit-cell description" contenteditable="true" data-field="description">Wireless Mouse<span class="edit-indicator"><i class="fas fa-edit"></i></span></td>
                                <td class="center orig-qty">5</td>
                                <td contenteditable="true" class="center return-qty">2</td>
                                <td class="center uom">PCS</td>
                                <td class="right unit-price">45.40</td>
                                <td>
                                    <select class="form-select return-reason">
                                        <option value="damaged">Damaged</option>
                                        <option value="wrong" selected>Wrong Item</option>
                                        <option value="expired">Expired</option>
                                        <option value="other">Other</option>
                                    </select>
                                </td>
                                <td>
                                    <select class="form-select condition">
                                        <option value="good" selected>Good</option>
                                        <option value="damaged">Damaged</option>
                                        <option value="opened">Opened/Used</option>
                                        <option value="defective">Defective</option>
                                    </select>
                                </td>
                                <td class="right line-total">90.80</td>
                                <td class="center">
                                    <button class="btn-sm btn-danger" onclick="purchaseModule.deletePRReturnRow(this)" title="Delete">
                                        <i class="fas fa-trash"></i>
                                    </button>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- Compact Summary -->
            <div class="summary-panel">
                <div class="summary-grid">
                    <div class="summary-left">
                        <div class="summary-row">
                            <span class="summary-label"><i class="fas fa-list-alt"></i> Subtotal</span>
                            <span class="summary-value" id="subtotal">OMR 540.80</span>
                        </div>
                        <div class="summary-row highlight">
                            <span class="summary-label"><i class="fas fa-percentage"></i> Tax (5%)</span>
                            <span class="summary-value" id="tax">OMR 27.04</span>
                        </div>
                        <div class="summary-row">
                            <span class="summary-label"><i class="fas fa-truck"></i> Restocking Fee</span>
                            <span class="summary-value" id="restocking">OMR 0.00</span>
                        </div>
                        <div class="summary-row total">
                            <span class="summary-label"><i class="fas fa-undo-alt"></i> Total Return Value</span>
                            <span class="summary-value" id="grandTotal">OMR 567.84</span>
                        </div>
                    </div>

                    <div class="stats-box">
                        <div class="stats-title"><i class="fas fa-chart-bar"></i> Statistics</div>
                        <div class="stat-item">
                            <span class="stat-label"><i class="fas fa-box"></i> Return Items</span>
                            <span class="stat-value" id="itemCount">2</span>
                        </div>
                        <div class="stat-item">
                            <span class="stat-label"><i class="fas fa-sort-numeric-up"></i> Total Qty</span>
                            <span class="stat-value" id="totalQty">3</span>
                        </div>
                        <div class="stat-item">
                            <span class="stat-label"><i class="fas fa-dollar-sign"></i> Avg Value</span>
                            <span class="stat-value" id="avgValue">OMR 270.40</span>
                        </div>
                        <div class="stat-item">
                            <span class="stat-label"><i class="fas fa-percentage"></i> Tax Rate</span>
                            <span class="stat-value" id="taxRate">5%</span>
                        </div>
                    </div>
                </div>
            </div>
        `;
    },

    // Get Goods Received Note form HTML template
    getGRNFormHTML() {
        return `
            <!-- Compact Toolbar -->
            <div class="toolbar">
                <div class="toolbar-group">
                    <button class="btn-tool primary" id="saveBtn" title="Save (Ctrl+S)">
                        <i class="fas fa-save"></i> Save
                    </button>
                    <button class="btn-tool accent" id="submitBtn" title="Submit GRN">
                        <i class="fas fa-paper-plane"></i> Submit
                    </button>
                    <button class="btn-tool success" id="approveBtn" title="Approve GRN">
                        <i class="fas fa-check"></i> Approve
                    </button>
                </div>

                <div class="toolbar-group">
                    <button class="btn-tool" id="printBtn" title="Print (Ctrl+P)">
                        <i class="fas fa-print"></i> Print
                    </button>
                    <button class="btn-tool" id="exportPDFBtn" title="Export PDF">
                        <i class="fas fa-file-pdf"></i> PDF
                    </button>
                    <button class="btn-tool" id="exportExcelBtn" title="Export Excel">
                        <i class="fas fa-file-excel"></i> Excel
                    </button>
                </div>

                <div class="toolbar-group">
                    <button class="btn-tool" id="importPOBtn" title="Import from Purchase Order">
                        <i class="fas fa-file-import"></i> Import PO
                    </button>
                    <button class="btn-tool" id="qualityCheckBtn" title="Quality Check">
                        <i class="fas fa-clipboard-check"></i> QC
                    </button>
                    <button class="btn-tool" id="recalcBtn" title="Recalculate (F9)">
                        <i class="fas fa-calculator"></i> Recalc
                    </button>
                </div>

                <div class="toolbar-group">
                    <button class="btn-tool danger" id="rejectBtn" title="Reject Items">
                        <i class="fas fa-times-circle"></i> Reject
                    </button>
                </div>
            </div>

            <!-- Compact Header -->
            <div class="page-header">
                <div class="doc-info">
                    <div class="doc-icon">
                        <i class="fas fa-box-open"></i>
                    </div>
                    <div>
                        <h1 class="doc-title">Goods Received Note (GRN)</h1>
                        <p class="doc-subtitle">Enterprise Solutions</p>
                    </div>
                </div>

                <div></div>

                <div class="doc-meta">
                    <div class="meta-item">
                        <div class="meta-label">Status</div>
                        <div><span class="status-badge" id="grnStatus">DRAFT</span></div>
                    </div>
                    <div class="meta-item">
                        <div class="meta-label">GRN #</div>
                        <div class="meta-value">GRN-2025-00456</div>
                    </div>
                    <div class="meta-item">
                        <div class="meta-label">Date</div>
                        <div class="meta-value" id="currentDate">25-Sep-2025</div>
                    </div>
                </div>
            </div>

            <!-- Workflow Progress -->
            <div class="approval-workflow">
                <div class="workflow-steps">
                    <div class="workflow-step completed">
                        <div class="step-icon">
                            <i class="fas fa-clipboard-list"></i>
                        </div>
                        <div class="step-label">Purchase Request</div>
                    </div>
                    <div class="workflow-step completed">
                        <div class="step-icon">
                            <i class="fas fa-shopping-cart"></i>
                        </div>
                        <div class="step-label">Purchase Order</div>
                    </div>
                    <div class="workflow-step current">
                        <div class="step-icon">
                            <i class="fas fa-box-open"></i>
                        </div>
                        <div class="step-label">Goods Received</div>
                    </div>
                    <div class="workflow-step">
                        <div class="step-icon">
                            <i class="fas fa-clipboard-check"></i>
                        </div>
                        <div class="step-label">Quality Check</div>
                    </div>
                    <div class="workflow-step">
                        <div class="step-icon">
                            <i class="fas fa-warehouse"></i>
                        </div>
                        <div class="step-label">Stock Update</div>
                    </div>
                </div>
            </div>

            <!-- Receipt Information -->
            <div class="form-section">
                <div class="section-header" onclick="purchaseModule.toggleSection(this)">
                    <h2 class="section-title"><i class="fas fa-info-circle"></i> Receipt Information</h2>
                    <i class="fas fa-chevron-up"></i>
                </div>
                <div class="section-body">
                    <div class="form-row">
                        <div class="form-group">
                            <label class="form-label">Receipt Date <span class="required">*</span></label>
                            <input type="date" class="form-control" id="receiptDate" value="2025-09-25">
                        </div>
                        <div class="form-group">
                            <label class="form-label">Reference PO # <span class="required">*</span></label>
                            <input type="text" class="form-control" id="referencePO" value="PO-2025-00123" readonly>
                        </div>
                        <div class="form-group">
                            <label class="form-label">Supplier</label>
                            <input type="text" class="form-control" id="supplierName" value="Premium Goods Ltd" readonly>
                        </div>
                        <div class="form-group">
                            <label class="form-label">Supplier Code</label>
                            <input type="text" class="form-control" id="supplierCode" value="SUP001" readonly>
                        </div>
                    </div>
                    <div class="form-row">
                        <div class="form-group">
                            <label class="form-label">Delivery Note #</label>
                            <input type="text" class="form-control" id="deliveryNote" placeholder="Supplier's delivery note number">
                        </div>
                        <div class="form-group">
                            <label class="form-label">Invoice #</label>
                            <input type="text" class="form-control" id="invoiceNumber" placeholder="Supplier's invoice number">
                        </div>
                        <div class="form-group">
                            <label class="form-label">Vehicle/Container #</label>
                            <input type="text" class="form-control" id="vehicleNumber" placeholder="Vehicle or container number">
                        </div>
                        <div class="form-group">
                            <label class="form-label">Received By</label>
                            <input type="text" class="form-control" id="receivedBy" value="Ahmed Al-Rashid">
                        </div>
                    </div>
                    <div class="form-row">
                        <div class="form-group">
                            <label class="form-label">Warehouse Location</label>
                            <select class="form-select" id="warehouseLocation">
                                <option value="WH-001" selected>Main Warehouse - Muscat</option>
                                <option value="WH-002">Secondary Warehouse - Salalah</option>
                                <option value="WH-003">Distribution Center - Sohar</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label class="form-label">Remarks</label>
                            <textarea class="form-control" id="remarks" placeholder="Any remarks or observations about the delivery"></textarea>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Received Items Table -->
            <div class="table-container">
                <div class="table-header">
                    <h2 class="section-title"><i class="fas fa-boxes"></i> Received Items</h2>
                    <button class="btn-add" onclick="purchaseModule.acceptAllGRN()">
                        <i class="fas fa-check-double"></i> Accept All
                    </button>
                </div>

                <!-- Search and Filter Bar -->
                <div class="search-filter-bar">
                    <div class="search-box">
                        <i class="fas fa-search"></i>
                        <input type="text" id="itemSearch" placeholder="Search by item code, description, or scan barcode..." autocomplete="off">
                    </div>

                    <div class="filter-group">
                        <select id="qualityFilter" class="filter-select">
                            <option value="">All Quality Status</option>
                            <option value="Passed">Passed</option>
                            <option value="Failed">Failed</option>
                            <option value="Pending">Pending</option>
                        </select>

                        <select id="varianceFilter" class="filter-select">
                            <option value="">All Items</option>
                            <option value="Variance">With Variance</option>
                            <option value="NoVariance">No Variance</option>
                        </select>

                        <button id="clearFilters" class="btn-tool">
                            <i class="fas fa-times"></i> Clear
                        </button>
                    </div>

                    <div class="scanner-controls">
                        <button id="toggleScanner" class="btn-scanner">
                            <i class="fas fa-barcode"></i> Scanner Mode
                        </button>
                        <div id="scannerIndicator" class="scanner-indicator" style="display: none;"></div>
                    </div>
                </div>

                <div class="table-wrapper">
                    <table class="erp-table" id="grnTable">
                        <thead>
                            <tr>
                                <th class="center" style="width: 40px;">SL</th>
                                <th style="min-width: 100px;">Item Code</th>
                                <th style="min-width: 180px;">Description</th>
                                <th class="center" style="width: 70px;">Ordered</th>
                                <th class="center" style="width: 80px;">Received</th>
                                <th class="center" style="width: 80px;">Accepted</th>
                                <th class="center" style="width: 80px;">Rejected</th>
                                <th class="center" style="width: 80px;">Variance</th>
                                <th class="center" style="width: 60px;">UoM</th>
                                <th class="center" style="width: 100px;">Quality</th>
                                <th class="center" style="width: 80px;">Action</th>
                            </tr>
                        </thead>
                        <tbody id="tableBody">
                            <tr>
                                <td class="row-num center">01</td>
                                <td class="item-code">LAPTOP001</td>
                                <td class="description">Dell Laptop Core i5</td>
                                <td class="center ordered-qty">2</td>
                                <td contenteditable="true" class="center received-qty">2</td>
                                <td class="center accepted-qty qty-accepted">2</td>
                                <td class="center rejected-qty qty-rejected">0</td>
                                <td class="center variance-qty qty-variance">0</td>
                                <td class="center uom">PCS</td>
                                <td class="center">
                                    <select class="form-select quality-status">
                                        <option value="Pending" selected>Pending</option>
                                        <option value="Passed">Passed</option>
                                        <option value="Failed">Failed</option>
                                    </select>
                                </td>
                                <td class="center">
                                <button class="btn-sm btn-info" onclick="purchaseModule.inspectGRNItem(this)" title="Quality Inspection">
                                    <i class="fas fa-search"></i>
                                </button>
                                </td>
                            </tr>
                            <tr>
                                <td class="row-num center">02</td>
                                <td class="item-code">MOUSE001</td>
                                <td class="description">Wireless Mouse</td>
                                <td class="center ordered-qty">5</td>
                                <td contenteditable="true" class="center received-qty">5</td>
                                <td class="center accepted-qty qty-accepted">4</td>
                                <td class="center rejected-qty qty-rejected">1</td>
                                <td class="center variance-qty qty-variance">0</td>
                                <td class="center uom">PCS</td>
                                <td class="center">
                                    <select class="form-select quality-status">
                                        <option value="Pending">Pending</option>
                                        <option value="Passed" selected>Passed</option>
                                        <option value="Failed">Failed</option>
                                    </select>
                                </td>
                                <td class="center">
                                    <button class="btn-sm btn-info" onclick="purchaseModule.inspectGRNItem(this)" title="Quality Inspection">
                                        <i class="fas fa-search"></i>
                                    </button>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- Compact Summary -->
            <div class="summary-panel">
                <div class="summary-grid">
                    <div class="summary-left">
                        <div class="summary-row">
                            <span class="summary-label"><i class="fas fa-shopping-cart"></i> Total Ordered</span>
                            <span class="summary-value" id="totalOrdered">7</span>
                        </div>
                        <div class="summary-row highlight">
                            <span class="summary-label"><i class="fas fa-truck"></i> Total Received</span>
                            <span class="summary-value" id="totalReceived">7</span>
                        </div>
                        <div class="summary-row success">
                            <span class="summary-label"><i class="fas fa-check-circle"></i> Total Accepted</span>
                            <span class="summary-value" id="totalAccepted">6</span>
                        </div>
                        <div class="summary-row danger">
                            <span class="summary-label"><i class="fas fa-times-circle"></i> Total Rejected</span>
                            <span class="summary-value" id="totalRejected">1</span>
                        </div>
                        <div class="summary-row total">
                            <span class="summary-label"><i class="fas fa-percent"></i> Acceptance Rate</span>
                            <span class="summary-value" id="acceptanceRate">85.71%</span>
                        </div>
                    </div>

                    <div class="stats-box">
                        <div class="stats-title"><i class="fas fa-chart-bar"></i> Quality Statistics</div>
                        <div class="stat-item">
                            <span class="stat-label"><i class="fas fa-box"></i> Total Items</span>
                            <span class="stat-value" id="itemCount">2</span>
                        </div>
                        <div class="stat-item">
                            <span class="stat-label"><i class="fas fa-check"></i> QC Passed</span>
                            <span class="stat-value success" id="qcPassed">1</span>
                        </div>
                        <div class="stat-item">
                            <span class="stat-label"><i class="fas fa-times"></i> QC Failed</span>
                            <span class="stat-value danger" id="qcFailed">0</span>
                        </div>
                        <div class="stat-item">
                            <span class="stat-label"><i class="fas fa-clock"></i> QC Pending</span>
                            <span class="stat-value" id="qcPending">1</span>
                        </div>
                    </div>
                </div>
            </div>
        `;
    },

    // Initialize GRN form functionality
    initializeGRNForm(formWindow) {
        const formElement = formWindow.element;

        // Set current date
        const today = new Date();
        const currentDateElement = formElement.querySelector('#currentDate');
        if (currentDateElement) {
            currentDateElement.textContent = this.formatDate(today);
        }

        // Initialize search and filter functionality
        this.initializeGRNSearchAndFilter(formElement);

        // Initialize scanner mode
        this.initializeScannerMode(formElement);

        // Initialize table calculations
        this.recalculateGRNAll(formElement);

        // Add event listeners for editable cells
        const editableCells = formElement.querySelectorAll('td[contenteditable="true"]');
        editableCells.forEach(cell => {
            cell.addEventListener('blur', () => {
                this.validateGRNReceivedQty(cell);
                this.recalculateGRNAll(formElement);
            });
            cell.addEventListener('keydown', function(e) {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    this.blur();
                }
            });
        });

        // Add event listeners for quality status changes
        const qualitySelects = formElement.querySelectorAll('.quality-status');
        qualitySelects.forEach(select => {
            select.addEventListener('change', function() {
                purchaseModule.updateGRNQualityBadge(this);
                purchaseModule.recalculateGRNAll(formElement);
            });
        });

        // Bind toolbar buttons
        this.bindGRNToolbarButtons(formElement);
    },

    // Initialize GRN search and filter functionality
    initializeGRNSearchAndFilter(formElement) {
        const itemSearch = formElement.querySelector('#itemSearch');
        const qualityFilter = formElement.querySelector('#qualityFilter');
        const varianceFilter = formElement.querySelector('#varianceFilter');
        const clearFilters = formElement.querySelector('#clearFilters');

        if (itemSearch) {
            itemSearch.addEventListener('input', () => this.filterGRNTable(formElement));
        }
        if (qualityFilter) {
            qualityFilter.addEventListener('change', () => this.filterGRNTable(formElement));
        }
        if (varianceFilter) {
            varianceFilter.addEventListener('change', () => this.filterGRNTable(formElement));
        }
        if (clearFilters) {
            clearFilters.addEventListener('click', () => this.clearGRNFilters(formElement));
        }
    },

    // Recalculate all GRN row totals and summary
    recalculateGRNAll(formElement) {
        const rows = formElement.querySelectorAll('#tableBody tr');
        let totalOrdered = 0;
        let totalReceived = 0;
        let totalAccepted = 0;
        let totalRejected = 0;
        let totalItems = 0;
        let qcPassed = 0;
        let qcFailed = 0;
        let qcPending = 0;

        rows.forEach(row => {
            const orderedQty = parseFloat(row.querySelector('.ordered-qty')?.textContent) || 0;
            const receivedQty = parseFloat(row.querySelector('.received-qty')?.textContent) || 0;
            const acceptedQty = parseFloat(row.querySelector('.accepted-qty')?.textContent) || 0;
            const rejectedQty = parseFloat(row.querySelector('.rejected-qty')?.textContent) || 0;
            const variance = receivedQty - orderedQty;

            // Update variance display
            row.querySelector('.variance-qty').textContent = variance;

            // Add to totals
            totalOrdered += orderedQty;
            totalReceived += receivedQty;
            totalAccepted += acceptedQty;
            totalRejected += rejectedQty;
            totalItems += 1;

            // Count quality status
            const qualityStatus = row.querySelector('.quality-status').value;
            if (qualityStatus === 'Passed') qcPassed++;
            else if (qualityStatus === 'Failed') qcFailed++;
            else qcPending++;
        });

        // Calculate acceptance rate
        const acceptanceRate = totalReceived > 0 ? (totalAccepted / totalReceived * 100).toFixed(2) : 0;

        // Update summary
        this.updateSummaryField(formElement, '#totalOrdered', totalOrdered);
        this.updateSummaryField(formElement, '#totalReceived', totalReceived);
        this.updateSummaryField(formElement, '#totalAccepted', totalAccepted);
        this.updateSummaryField(formElement, '#totalRejected', totalRejected);
        this.updateSummaryField(formElement, '#acceptanceRate', acceptanceRate + '%');

        // Update statistics
        this.updateSummaryField(formElement, '#itemCount', totalItems);
        this.updateSummaryField(formElement, '#qcPassed', qcPassed);
        this.updateSummaryField(formElement, '#qcFailed', qcFailed);
        this.updateSummaryField(formElement, '#qcPending', qcPending);
    },

    // Validate GRN received quantity
    validateGRNReceivedQty(cell) {
        const row = cell.closest('tr');
        const orderedQty = parseFloat(row.querySelector('.ordered-qty').textContent) || 0;
        let receivedQty = parseFloat(cell.textContent) || 0;

        // Check if received quantity exceeds ordered quantity
        if (receivedQty > orderedQty) {
            if (!confirm(`Received quantity (${receivedQty}) exceeds ordered quantity (${orderedQty}). Do you want to accept this variance?`)) {
                cell.textContent = orderedQty;
                receivedQty = orderedQty;
            }
        }

        // Update accepted quantity (initially same as received)
        const acceptedCell = row.querySelector('.accepted-qty');
        if (acceptedCell.textContent === '0' || acceptedCell.textContent === '') {
            acceptedCell.textContent = receivedQty;
        }
    },

    // Update GRN quality badge
    updateGRNQualityBadge(select) {
        const value = select.value;
        select.className = 'form-select quality-status';

        if (value === 'Passed') {
            select.style.background = '#DEF7EC';
            select.style.color = '#047857';
        } else if (value === 'Failed') {
            select.style.background = '#FDE8E8';
            select.style.color = '#DC2626';
        } else {
            select.style.background = '#FEF3C7';
            select.style.color = '#D97706';
        }
    },

    // Quality inspection for GRN item
    inspectGRNItem(button) {
        const row = button.closest('tr');
        const itemCode = row.querySelector('.item-code').textContent;
        const description = row.querySelector('.description').textContent;
        const receivedQty = row.querySelector('.received-qty').textContent;

        // In a real application, this would open a detailed inspection form
        const inspection = prompt(`Quality Inspection for ${itemCode} - ${description}\n\nReceived Quantity: ${receivedQty}\n\nEnter accepted quantity:`);

        if (inspection !== null) {
            const acceptedQty = parseFloat(inspection) || 0;
            const receivedQtyNum = parseFloat(receivedQty) || 0;
            const rejectedQty = receivedQtyNum - acceptedQty;

            row.querySelector('.accepted-qty').textContent = acceptedQty;
            row.querySelector('.rejected-qty').textContent = rejectedQty;

            // Update quality status based on acceptance
            const qualitySelect = row.querySelector('.quality-status');
            if (rejectedQty === 0 && acceptedQty > 0) {
                qualitySelect.value = 'Passed';
            } else if (acceptedQty === 0) {
                qualitySelect.value = 'Failed';
            }
            this.updateGRNQualityBadge(qualitySelect);

            this.recalculateGRNAll(button.closest('[id*="grn-form-window"]'));
        }
    },

    // Accept all GRN items
    acceptAllGRN() {
        if (confirm('Accept all received items as is?')) {
            const formElement = document.querySelector('[id*="grn-form-window"]');
            if (!formElement) return;

            const rows = formElement.querySelectorAll('#tableBody tr');
            rows.forEach(row => {
                const receivedQty = parseFloat(row.querySelector('.received-qty').textContent) || 0;
                row.querySelector('.accepted-qty').textContent = receivedQty;
                row.querySelector('.rejected-qty').textContent = 0;

                const qualitySelect = row.querySelector('.quality-status');
                qualitySelect.value = 'Passed';
                this.updateGRNQualityBadge(qualitySelect);
            });

            this.recalculateGRNAll(formElement);
            HoorERP.showNotification('All items accepted successfully!', 'success');
        }
    },

    // Filter GRN table based on search and filter criteria
    filterGRNTable(formElement) {
        const itemSearch = formElement.querySelector('#itemSearch');
        const qualityFilter = formElement.querySelector('#qualityFilter');
        const varianceFilter = formElement.querySelector('#varianceFilter');

        const searchText = itemSearch ? itemSearch.value.toLowerCase() : '';
        const qualityValue = qualityFilter ? qualityFilter.value : '';
        const varianceValue = varianceFilter ? varianceFilter.value : '';

        const rows = formElement.querySelectorAll('#tableBody tr');

        rows.forEach(row => {
            const itemCode = row.querySelector('.item-code')?.textContent.toLowerCase() || '';
            const description = row.querySelector('.description')?.textContent.toLowerCase() || '';
            const qualityStatus = row.querySelector('.quality-status').value;
            const variance = parseFloat(row.querySelector('.variance-qty').textContent) || 0;

            const matchesSearch = !searchText ||
                itemCode.includes(searchText) ||
                description.includes(searchText);

            const matchesQuality = !qualityValue || qualityStatus === qualityValue;

            let matchesVariance = true;
            if (varianceValue === 'Variance') {
                matchesVariance = variance !== 0;
            } else if (varianceValue === 'NoVariance') {
                matchesVariance = variance === 0;
            }

            if (matchesSearch && matchesQuality && matchesVariance) {
                row.style.display = '';
            } else {
                row.style.display = 'none';
            }
        });
    },

    // Clear GRN filters
    clearGRNFilters(formElement) {
        const itemSearch = formElement.querySelector('#itemSearch');
        const qualityFilter = formElement.querySelector('#qualityFilter');
        const varianceFilter = formElement.querySelector('#varianceFilter');

        if (itemSearch) itemSearch.value = '';
        if (qualityFilter) qualityFilter.value = '';
        if (varianceFilter) varianceFilter.value = '';

        this.filterGRNTable(formElement);
    },

    // Bind GRN toolbar buttons
    bindGRNToolbarButtons(formElement) {
        const submitBtn = formElement.querySelector('#submitBtn');
        const approveBtn = formElement.querySelector('#approveBtn');
        const saveBtn = formElement.querySelector('#saveBtn');
        const importPOBtn = formElement.querySelector('#importPOBtn');
        const qualityCheckBtn = formElement.querySelector('#qualityCheckBtn');
        const recalcBtn = formElement.querySelector('#recalcBtn');
        const rejectBtn = formElement.querySelector('#rejectBtn');
        const printBtn = formElement.querySelector('#printBtn');

        if (submitBtn) {
            submitBtn.addEventListener('click', () => this.submitGRN(formElement));
        }
        if (approveBtn) {
            approveBtn.addEventListener('click', () => this.approveGRN(formElement));
        }
        if (saveBtn) {
            saveBtn.addEventListener('click', () => this.saveGRN(formElement));
        }
        if (importPOBtn) {
            importPOBtn.addEventListener('click', () => this.importGRNFromPO(formElement));
        }
        if (qualityCheckBtn) {
            qualityCheckBtn.addEventListener('click', () => this.openGRNQualityCheck(formElement));
        }
        if (recalcBtn) {
            recalcBtn.addEventListener('click', () => this.recalculateGRNAll(formElement));
        }
        if (rejectBtn) {
            rejectBtn.addEventListener('click', () => this.rejectGRNItems(formElement));
        }
        if (printBtn) {
            printBtn.addEventListener('click', () => this.printGRN(formElement));
        }
    },

    // GRN toolbar button handlers
    submitGRN(formElement) {
        if (confirm('Submit this Goods Received Note?')) {
            const grnStatus = formElement.querySelector('#grnStatus');
            if (grnStatus) {
                grnStatus.textContent = 'SUBMITTED';
                grnStatus.className = 'status-badge';
            }
            HoorERP.showNotification('GRN submitted successfully!', 'success');
        }
    },

    approveGRN(formElement) {
        if (confirm('Approve this Goods Received Note?')) {
            const grnStatus = formElement.querySelector('#grnStatus');
            if (grnStatus) {
                grnStatus.textContent = 'APPROVED';
                grnStatus.className = 'status-badge approved';
            }
            HoorERP.showNotification('GRN approved successfully! Stock will be updated.', 'success');
        }
    },

    saveGRN(formElement) {
        HoorERP.showNotification('GRN saved successfully!', 'success');
    },

    importGRNFromPO(formElement) {
        HoorERP.showNotification('Importing data from Purchase Order PO-2025-00123...', 'info');
    },

    openGRNQualityCheck(formElement) {
        HoorERP.showNotification('Opening quality check module...', 'info');
    },

    rejectGRNItems(formElement) {
        const rows = formElement.querySelectorAll('#tableBody tr');
        let hasRejected = false;

        rows.forEach(row => {
            const rejectedQty = parseFloat(row.querySelector('.rejected-qty').textContent) || 0;
            if (rejectedQty > 0) {
                hasRejected = true;
            }
        });

        if (!hasRejected) {
            HoorERP.showNotification('No items to reject. Please perform quality inspection first.', 'warning');
            return;
        }

        if (confirm('Reject selected items and create return note?')) {
            HoorERP.showNotification('Return note created for rejected items.', 'success');
        }
    },

    printGRN(formElement) {
        window.print();
    },

    // Initialize Purchase Entry form functionality
    initializePurchaseEntryForm(formWindow) {
        const formElement = formWindow.element;

        // Set current date
        const today = new Date();
        const currentDateElement = formElement.querySelector('#currentDate');
        if (currentDateElement) {
            currentDateElement.textContent = this.formatDate(today);
        }

        // Initialize journal calculations
        this.recalculatePurchaseEntryJournal(formElement);

        // Add event listeners for editable cells
        const editableCells = formElement.querySelectorAll('td[contenteditable="true"]');
        editableCells.forEach(cell => {
            cell.addEventListener('blur', () => {
                this.recalculatePurchaseEntryJournal(formElement);
            });
            cell.addEventListener('keydown', function(e) {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    this.blur();
                }
            });
        });

        // Update due date when payment terms change
        const paymentTerms = formElement.querySelector('#paymentTerms');
        const entryDate = formElement.querySelector('#entryDate');
        if (paymentTerms && entryDate) {
            paymentTerms.addEventListener('change', () => this.updatePurchaseEntryDueDate(formElement));
            entryDate.addEventListener('change', () => this.updatePurchaseEntryDueDate(formElement));
        }

        // Bind toolbar buttons
        this.bindPurchaseEntryToolbarButtons(formElement);
    },

    // Recalculate Purchase Entry journal totals
    recalculatePurchaseEntryJournal(formElement) {
        const rows = formElement.querySelectorAll('#tableBody tr');
        let totalDebit = 0;
        let totalCredit = 0;

        rows.forEach(row => {
            const debit = parseFloat(row.querySelector('.debit-amount')?.textContent.replace(',', '')) || 0;
            const credit = parseFloat(row.querySelector('.credit-amount')?.textContent.replace(',', '')) || 0;

            totalDebit += debit;
            totalCredit += credit;
        });

        const difference = Math.abs(totalDebit - totalCredit);

        // Update summary
        this.updateSummaryField(formElement, '#totalDebit', 'OMR ' + totalDebit.toFixed(2));
        this.updateSummaryField(formElement, '#totalCredit', 'OMR ' + totalCredit.toFixed(2));
        this.updateSummaryField(formElement, '#difference', 'OMR ' + difference.toFixed(2));

        // Update journal status badge
        const journalStatus = formElement.querySelector('#journalStatus');
        const differenceCard = formElement.querySelector('.summary-card.difference');

        if (difference === 0 && totalDebit > 0) {
            if (journalStatus) {
                journalStatus.innerHTML = '<i class="fas fa-check-circle"></i> Balanced';
                journalStatus.className = 'journal-badge balanced';
            }
            if (differenceCard) {
                differenceCard.classList.add('balanced');
                differenceCard.classList.remove('unbalanced');
            }
        } else {
            if (journalStatus) {
                journalStatus.innerHTML = '<i class="fas fa-exclamation-triangle"></i> Unbalanced';
                journalStatus.className = 'journal-badge unbalanced';
            }
            if (differenceCard) {
                differenceCard.classList.remove('balanced');
                differenceCard.classList.add('unbalanced');
            }
        }
    },

    // Update Purchase Entry due date based on payment terms
    updatePurchaseEntryDueDate(formElement) {
        const entryDate = formElement.querySelector('#entryDate');
        const paymentTerms = formElement.querySelector('#paymentTerms');
        const dueDate = formElement.querySelector('#dueDate');

        if (!entryDate || !paymentTerms || !dueDate) return;

        const entryDateValue = new Date(entryDate.value);
        const paymentTermsValue = paymentTerms.value;

        let daysToAdd = 30;
        if (paymentTermsValue === 'Net 15') daysToAdd = 15;
        else if (paymentTermsValue === 'Net 60') daysToAdd = 60;
        else if (paymentTermsValue === 'COD') daysToAdd = 0;

        const dueDateValue = new Date(entryDateValue);
        dueDateValue.setDate(dueDateValue.getDate() + daysToAdd);

        dueDate.value = dueDateValue.toISOString().split('T')[0];
    },

    // Add new journal line for Purchase Entry
    addPurchaseEntryJournalLine(formElement) {
        if (!formElement) {
            // If called from global context, find the active form window
            const formWindows = document.querySelectorAll('[id*="purchase-entry-form-window"]');
            if (formWindows.length > 0) {
                formElement = formWindows[0];
            } else {
                return;
            }
        }

        const tbody = formElement.querySelector('#tableBody');
        if (!tbody) return;

        const rowCount = tbody.rows.length + 1;
        const row = tbody.insertRow();

        row.innerHTML = `
            <td class="row-num center">${rowCount.toString().padStart(2, '0')}</td>
            <td class="account-code">0000-00</td>
            <td class="account-name">Select Account</td>
            <td contenteditable="true" class="description">Description</td>
            <td contenteditable="true" class="right debit-amount">0.00</td>
            <td contenteditable="true" class="right credit-amount">0.00</td>
            <td class="center">
                <select class="form-select cost-center">
                    <option value="">-</option>
                    <option value="IT">IT</option>
                    <option value="Admin">Admin</option>
                    <option value="Sales">Sales</option>
                </select>
            </td>
            <td class="center">
                <button class="btn-sm btn-danger" onclick="purchaseModule.deletePurchaseEntryRow(this)" title="Delete">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;

        // Add event listeners to the new row
        row.querySelectorAll('td[contenteditable="true"]').forEach(cell => {
            cell.addEventListener('blur', () => {
                this.recalculatePurchaseEntryJournal(formElement);
            });
            cell.addEventListener('keydown', function(e) {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    this.blur();
                }
            });
        });

        // Make account code cell clickable for account selection
        const accountCodeCell = row.querySelector('.account-code');
        accountCodeCell.style.cursor = 'pointer';
        accountCodeCell.addEventListener('click', function() {
            purchaseModule.showPurchaseEntryAccountSelector(this);
        });

        this.recalculatePurchaseEntryJournal(formElement);
    },

    // Show account selector for Purchase Entry
    showPurchaseEntryAccountSelector(cell) {
        const accounts = [
            { code: "1000-01", name: "Cash in Hand", type: "Asset" },
            { code: "1100-01", name: "Bank Account - Main", type: "Asset" },
            { code: "1200-01", name: "Accounts Receivable", type: "Asset" },
            { code: "1300-01", name: "Inventory - Computer Equipment", type: "Asset" },
            { code: "1300-02", name: "Inventory - Office Supplies", type: "Asset" },
            { code: "1500-05", name: "VAT Input Tax", type: "Asset" },
            { code: "2100-01", name: "Accounts Payable - Suppliers", type: "Liability" },
            { code: "2200-01", name: "VAT Output Tax", type: "Liability" },
            { code: "3000-01", name: "Owner's Equity", type: "Equity" },
            { code: "4000-01", name: "Sales Revenue", type: "Revenue" },
            { code: "5000-01", name: "Cost of Goods Sold", type: "Expense" },
            { code: "5100-01", name: "Salaries Expense", type: "Expense" },
            { code: "5200-01", name: "Rent Expense", type: "Expense" }
        ];

        const accountsHTML = accounts.map(acc =>
            `<div class="account-option" onclick="purchaseModule.selectPurchaseEntryAccount(this, '${acc.code}', '${acc.name}')">
                <div>
                    <div class="account-name">${acc.name}</div>
                    <div class="account-code">${acc.code} - ${acc.type}</div>
                </div>
            </div>`
        ).join('');

        const dropdown = document.createElement('div');
        dropdown.className = 'account-dropdown';
        dropdown.innerHTML = accountsHTML;
        dropdown.style.display = 'block';

        const container = document.createElement('div');
        container.className = 'account-search-container';
        cell.parentNode.style.position = 'relative';
        cell.parentNode.appendChild(container);
        container.appendChild(dropdown);

        // Close dropdown when clicking outside
        setTimeout(() => {
            document.addEventListener('click', function closeDropdown(e) {
                if (!container.contains(e.target)) {
                    container.remove();
                    document.removeEventListener('click', closeDropdown);
                }
            });
        }, 100);
    },

    // Select account from dropdown for Purchase Entry
    selectPurchaseEntryAccount(element, code, name) {
        const container = element.closest('.account-search-container');
        const row = container.previousElementSibling.closest('tr');

        row.querySelector('.account-code').textContent = code;
        row.querySelector('.account-name').textContent = name;
        container.remove();
    },

    // Delete row from Purchase Entry journal table
    deletePurchaseEntryRow(button) {
        if (confirm('Are you sure you want to delete this journal entry?')) {
            const row = button.closest('tr');
            const formElement = button.closest('[id*="purchase-entry-form-window"]');
            row.remove();
            this.renumberPurchaseEntryRows(formElement);
            this.recalculatePurchaseEntryJournal(formElement);
        }
    },

    // Renumber Purchase Entry rows after deletion
    renumberPurchaseEntryRows(formElement) {
        const rows = formElement.querySelectorAll('#tableBody tr');
        rows.forEach((row, index) => {
            const rowNumCell = row.querySelector('.row-num');
            if (rowNumCell) {
                rowNumCell.textContent = (index + 1).toString().padStart(2, '0');
            }
        });
    },

    // Bind Purchase Entry toolbar buttons
    bindPurchaseEntryToolbarButtons(formElement) {
        const submitBtn = formElement.querySelector('#submitBtn');
        const postBtn = formElement.querySelector('#postBtn');
        const saveBtn = formElement.querySelector('#saveBtn');
        const importGRNBtn = formElement.querySelector('#importGRNBtn');
        const autoJournalBtn = formElement.querySelector('#autoJournalBtn');
        const recalcBtn = formElement.querySelector('#recalcBtn');
        const clearBtn = formElement.querySelector('#clearBtn');
        const printBtn = formElement.querySelector('#printBtn');

        if (submitBtn) {
            submitBtn.addEventListener('click', () => this.submitPurchaseEntry(formElement));
        }
        if (postBtn) {
            postBtn.addEventListener('click', () => this.postPurchaseEntry(formElement));
        }
        if (saveBtn) {
            saveBtn.addEventListener('click', () => this.savePurchaseEntry(formElement));
        }
        if (importGRNBtn) {
            importGRNBtn.addEventListener('click', () => this.importPurchaseEntryFromGRN(formElement));
        }
        if (autoJournalBtn) {
            autoJournalBtn.addEventListener('click', () => this.autoGeneratePurchaseEntryJournal(formElement));
        }
        if (recalcBtn) {
            recalcBtn.addEventListener('click', () => this.recalculatePurchaseEntryJournal(formElement));
        }
        if (clearBtn) {
            clearBtn.addEventListener('click', () => this.clearPurchaseEntry(formElement));
        }
        if (printBtn) {
            printBtn.addEventListener('click', () => this.printPurchaseEntry(formElement));
        }
    },

    // Purchase Entry toolbar button handlers
    submitPurchaseEntry(formElement) {
        const difference = parseFloat(formElement.querySelector('#difference').textContent.replace('OMR ', '')) || 0;

        if (difference !== 0) {
            alert('Cannot submit unbalanced journal entry!\nPlease ensure Debit = Credit.');
            return;
        }

        if (confirm('Submit this purchase entry for approval?')) {
            const entryStatus = formElement.querySelector('#entryStatus');
            if (entryStatus) {
                entryStatus.textContent = 'SUBMITTED';
                entryStatus.className = 'status-badge approved';
            }
            HoorERP.showNotification('Purchase entry submitted successfully!', 'success');
        }
    },

    postPurchaseEntry(formElement) {
        const status = formElement.querySelector('#entryStatus').textContent;
        const difference = parseFloat(formElement.querySelector('#difference').textContent.replace('OMR ', '')) || 0;

        if (difference !== 0) {
            alert('Cannot post unbalanced journal entry!\nPlease ensure Debit = Credit.');
            return;
        }

        if (status !== 'SUBMITTED' && status !== 'موافق عليه') {
            alert('Entry must be submitted before posting.');
            return;
        }

        if (confirm('Post this entry to the general ledger?\nThis action cannot be undone.')) {
            const entryStatus = formElement.querySelector('#entryStatus');
            if (entryStatus) {
                entryStatus.textContent = 'POSTED';
                entryStatus.className = 'status-badge posted';
            }
            HoorERP.showNotification('Entry posted to ledger successfully!\n\nGeneral Ledger has been updated.\nStock levels have been updated.', 'success');
        }
    },

    savePurchaseEntry(formElement) {
        HoorERP.showNotification('Purchase entry saved successfully!', 'success');
    },

    importPurchaseEntryFromGRN(formElement) {
        if (confirm('Import data from GRN-2025-00456?\nThis will populate purchase amounts and automatically generate journal entries.')) {
            HoorERP.showNotification('Data imported from GRN successfully!\nJournal entries generated automatically.', 'success');
            this.recalculatePurchaseEntryJournal(formElement);
        }
    },

    autoGeneratePurchaseEntryJournal(formElement) {
        if (confirm('Auto-generate journal entries based on GRN data?\nThis will replace existing entries.')) {
            HoorERP.showNotification('Journal entries generated automatically!\n\nDebit: Inventory & Tax\nCredit: Accounts Payable', 'success');
            this.recalculatePurchaseEntryJournal(formElement);
        }
    },

    clearPurchaseEntry(formElement) {
        if (confirm('Are you sure you want to clear the draft?')) {
            // Reset form fields
            const inputs = formElement.querySelectorAll('input, textarea, select');
            inputs.forEach(input => {
                if (input.type === 'date') {
                    if (input.id === 'entryDate') input.value = '2025-09-25';
                    else if (input.id === 'invoiceDate') input.value = '2025-09-25';
                } else if (input.tagName === 'SELECT') {
                    input.selectedIndex = 0;
                } else {
                    input.value = '';
                }
            });

            // Clear table
            const tbody = formElement.querySelector('#tableBody');
            if (tbody) {
                tbody.innerHTML = '';
                this.addPurchaseEntryJournalLine(formElement); // Add one empty row
            }

            this.recalculatePurchaseEntryJournal(formElement);
            HoorERP.showNotification('Form cleared successfully', 'info');
        }
    },

    printPurchaseEntry(formElement) {
        window.print();
    },

    // Initialize Purchase Return form functionality
    initializePurchaseReturnForm(formWindow) {
        const formElement = formWindow.element;

        // Set current date
        const today = new Date();
        const currentDateElement = formElement.querySelector('#currentDate');
        if (currentDateElement) {
            currentDateElement.textContent = this.formatDate(today);
        }

        // Initialize enhanced supplier selection
        this.initializeSupplierSelection(formElement);

        // Initialize search and filter functionality
        this.initializePRReturnSearchAndFilter(formElement);

        // Initialize scanner mode
        this.initializeScannerMode(formElement);

        // Initialize table calculations
        this.recalculatePRReturnAll(formElement);

        // Initialize inline editing
        this.initializeInlineEditing(formElement);

        // Add event listeners for editable cells
        const editableCells = formElement.querySelectorAll('td[contenteditable="true"]');
        editableCells.forEach(cell => {
            cell.addEventListener('blur', () => {
                this.recalculatePRReturnAll(formElement);
            });
            cell.addEventListener('keydown', function(e) {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    this.blur();
                }
            });
        });

        // Bind toolbar buttons
        this.bindPRReturnToolbarButtons(formElement);
    },

    // Initialize PR Return search and filter functionality
    initializePRReturnSearchAndFilter(formElement) {
        const itemSearch = formElement.querySelector('#itemSearch');
        const reasonFilter = formElement.querySelector('#reasonFilter');
        const conditionFilter = formElement.querySelector('#conditionFilter');
        const clearFilters = formElement.querySelector('#clearFilters');

        if (itemSearch) {
            itemSearch.addEventListener('input', () => this.filterPRReturnTable(formElement));
        }
        if (reasonFilter) {
            reasonFilter.addEventListener('change', () => this.filterPRReturnTable(formElement));
        }
        if (conditionFilter) {
            conditionFilter.addEventListener('change', () => this.filterPRReturnTable(formElement));
        }
        if (clearFilters) {
            clearFilters.addEventListener('click', () => this.clearPRReturnFilters(formElement));
        }
    },

    // Recalculate all PR Return row totals and summary
    recalculatePRReturnAll(formElement) {
        const rows = formElement.querySelectorAll('#tableBody tr');
        let subtotal = 0;
        let totalTax = 0;
        let totalItems = 0;
        let totalQty = 0;

        rows.forEach(row => {
            const returnQty = parseFloat(row.querySelector('.return-qty')?.textContent) || 0;
            const unitPrice = parseFloat(row.querySelector('.unit-price')?.textContent) || 0;
            const lineTotal = returnQty * unitPrice;

            // Update line total
            const lineTotalCell = row.querySelector('.line-total');
            if (lineTotalCell) {
                lineTotalCell.textContent = lineTotal.toFixed(2);
            }

            // Add to totals
            subtotal += lineTotal;
            totalItems += 1;
            totalQty += returnQty;
        });

        // Calculate tax (5%)
        totalTax = subtotal * 0.05;
        const restocking = 0.00; // No restocking fee by default
        const grandTotal = subtotal + totalTax + restocking;
        const avgValue = totalItems > 0 ? subtotal / totalItems : 0;

        // Update summary
        this.updateSummaryField(formElement, '#subtotal', 'OMR ' + subtotal.toFixed(2));
        this.updateSummaryField(formElement, '#tax', 'OMR ' + totalTax.toFixed(2));
        this.updateSummaryField(formElement, '#restocking', 'OMR ' + restocking.toFixed(2));
        this.updateSummaryField(formElement, '#grandTotal', 'OMR ' + grandTotal.toFixed(2));

        // Update statistics
        this.updateSummaryField(formElement, '#itemCount', totalItems);
        this.updateSummaryField(formElement, '#totalQty', totalQty);
        this.updateSummaryField(formElement, '#avgValue', 'OMR ' + avgValue.toFixed(2));
    },

    // Bind PR Return toolbar buttons
    bindPRReturnToolbarButtons(formElement) {
        const submitBtn = formElement.querySelector('#submitBtn');
        const creditNoteBtn = formElement.querySelector('#creditNoteBtn');
        const saveBtn = formElement.querySelector('#saveBtn');
        const importBtn = formElement.querySelector('#importBtn');
        const recalcBtn = formElement.querySelector('#recalcBtn');
        const clearBtn = formElement.querySelector('#clearBtn');
        const printBtn = formElement.querySelector('#printBtn');

        if (submitBtn) {
            submitBtn.addEventListener('click', () => this.submitPRReturn(formElement));
        }
        if (creditNoteBtn) {
            creditNoteBtn.addEventListener('click', () => this.generatePRReturnCreditNote(formElement));
        }
        if (saveBtn) {
            saveBtn.addEventListener('click', () => this.savePRReturn(formElement));
        }
        if (importBtn) {
            importBtn.addEventListener('click', () => this.importPRReturnFromInvoice(formElement));
        }
        if (recalcBtn) {
            recalcBtn.addEventListener('click', () => this.recalculatePRReturnAll(formElement));
        }
        if (clearBtn) {
            clearBtn.addEventListener('click', () => this.clearPRReturn(formElement));
        }
        if (printBtn) {
            printBtn.addEventListener('click', () => this.printPRReturn(formElement));
        }
    },

    // Add new PR Return row to the table
    addPRReturnRow(formElement) {
        if (!formElement) {
            // If called from global context, find the active form window
            const formWindows = document.querySelectorAll('[id*="purchase-return-form-window"]');
            if (formWindows.length > 0) {
                formElement = formWindows[0];
            } else {
                return;
            }
        }

        const tbody = formElement.querySelector('#tableBody');
        if (!tbody) return;

        const rowCount = tbody.rows.length + 1;
        const row = tbody.insertRow();

        row.innerHTML = `
            <td class="row-num center">${rowCount.toString().padStart(2, '0')}</td>
            <td class="inline-edit-cell item-code" contenteditable="true" data-field="item-code">ITEM${rowCount.toString().padStart(3, '0')}<span class="edit-indicator"><i class="fas fa-edit"></i></span></td>
            <td class="inline-edit-cell description" contenteditable="true" data-field="description">New Return Item<span class="edit-indicator"><i class="fas fa-edit"></i></span></td>
            <td class="center orig-qty">0</td>
            <td contenteditable="true" class="center return-qty">1</td>
            <td class="center uom">PCS</td>
            <td class="right unit-price">0.00</td>
            <td>
                <select class="form-select return-reason">
                    <option value="damaged">Damaged</option>
                    <option value="wrong">Wrong Item</option>
                    <option value="expired">Expired</option>
                    <option value="other" selected>Other</option>
                </select>
            </td>
            <td>
                <select class="form-select condition">
                    <option value="good">Good</option>
                    <option value="damaged">Damaged</option>
                    <option value="opened">Opened/Used</option>
                    <option value="defective">Defective</option>
                </select>
            </td>
            <td class="right line-total">0.00</td>
            <td class="center">
                <button class="btn-sm btn-danger" onclick="purchaseModule.deletePRReturnRow(this)" title="Delete">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;

        // Add event listeners to the new row
        row.querySelectorAll('td[contenteditable="true"]').forEach(cell => {
            cell.addEventListener('blur', () => {
                this.recalculatePRReturnAll(formElement);
            });
            cell.addEventListener('keydown', function(e) {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    this.blur();
                }
            });
        });

        row.querySelector('.return-reason').addEventListener('change', () => this.filterPRReturnTable(formElement));
        row.querySelector('.condition').addEventListener('change', () => this.filterPRReturnTable(formElement));

        this.recalculatePRReturnAll(formElement);
    },

    // Delete PR Return row from table
    deletePRReturnRow(button) {
        if (confirm('Are you sure you want to delete this return item?')) {
            const row = button.closest('tr');
            const formElement = button.closest('[id*="purchase-return-form-window"]');
            row.remove();
            this.renumberPRReturnRows(formElement);
            this.recalculatePRReturnAll(formElement);
        }
    },

    // Renumber PR Return rows after deletion
    renumberPRReturnRows(formElement) {
        const rows = formElement.querySelectorAll('#tableBody tr');
        rows.forEach((row, index) => {
            const rowNumCell = row.querySelector('.row-num');
            if (rowNumCell) {
                rowNumCell.textContent = (index + 1).toString().padStart(2, '0');
            }
        });
    },

    // Filter PR Return table based on search and filter criteria
    filterPRReturnTable(formElement) {
        const itemSearch = formElement.querySelector('#itemSearch');
        const reasonFilter = formElement.querySelector('#reasonFilter');
        const conditionFilter = formElement.querySelector('#conditionFilter');

        const searchText = itemSearch ? itemSearch.value.toLowerCase() : '';
        const reasonValue = reasonFilter ? reasonFilter.value : '';
        const conditionValue = conditionFilter ? conditionFilter.value : '';

        const rows = formElement.querySelectorAll('#tableBody tr');

        rows.forEach(row => {
            const itemCode = row.querySelector('.item-code')?.textContent.toLowerCase() || '';
            const description = row.querySelector('.description')?.textContent.toLowerCase() || '';
            const reason = row.querySelector('.return-reason')?.value || '';
            const condition = row.querySelector('.condition')?.value || '';

            const matchesSearch = !searchText ||
                itemCode.includes(searchText) ||
                description.includes(searchText);

            const matchesReason = !reasonValue || reason === reasonValue;
            const matchesCondition = !conditionValue || condition === conditionValue;

            if (matchesSearch && matchesReason && matchesCondition) {
                row.style.display = '';
            } else {
                row.style.display = 'none';
            }
        });
    },

    // Clear PR Return filters
    clearPRReturnFilters(formElement) {
        const itemSearch = formElement.querySelector('#itemSearch');
        const reasonFilter = formElement.querySelector('#reasonFilter');
        const conditionFilter = formElement.querySelector('#conditionFilter');

        if (itemSearch) itemSearch.value = '';
        if (reasonFilter) reasonFilter.value = '';
        if (conditionFilter) conditionFilter.value = '';

        this.filterPRReturnTable(formElement);
    },

    // PR Return toolbar button handlers
    submitPRReturn(formElement) {
        if (confirm('Submit this Purchase Return?')) {
            const returnStatus = formElement.querySelector('#returnStatus');
            if (returnStatus) {
                returnStatus.textContent = 'SUBMITTED';
                returnStatus.className = 'status-badge';
            }
            HoorERP.showNotification('Purchase Return submitted successfully!', 'success');
        }
    },

    generatePRReturnCreditNote(formElement) {
        if (confirm('Generate credit note for this return?')) {
            HoorERP.showNotification('Credit note generated successfully!', 'success');
        }
    },

    savePRReturn(formElement) {
        HoorERP.showNotification('Purchase Return saved successfully!', 'success');
    },

    importPRReturnFromInvoice(formElement) {
        HoorERP.showNotification('Importing data from invoice...', 'info');
    },

    clearPRReturn(formElement) {
        if (confirm('Are you sure you want to clear the draft?')) {
            // Reset form fields
            const inputs = formElement.querySelectorAll('input, textarea, select');
            inputs.forEach(input => {
                if (input.type === 'date') {
                    if (input.id === 'returnDate') input.value = '2025-09-25';
                } else if (input.tagName === 'SELECT') {
                    input.selectedIndex = 0;
                } else {
                    input.value = '';
                }
            });

            // Clear table
            const tbody = formElement.querySelector('#tableBody');
            if (tbody) {
                tbody.innerHTML = '';
                this.addPRReturnRow(formElement); // Add one empty row
            }

            this.recalculatePRReturnAll(formElement);
            HoorERP.showNotification('Form cleared successfully', 'info');
        }
    },

    printPRReturn(formElement) {
        window.print();
    }
};
