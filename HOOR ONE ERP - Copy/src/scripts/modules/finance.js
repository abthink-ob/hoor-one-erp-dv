/**
 * HOOR ONE ERP - Finance Management Module
 * Handles accounting, financial reporting, budget management, and tax calculations
 */

window.financeModule = {
    title: 'Finance Management',
    icon: 'fas fa-calculator',
    defaultWidth: 1200,
    defaultHeight: 800,
    
    // Module data
    data: {
        accounts: [],
        transactions: [],
        invoices: [],
        budgets: [],
        reports: [],
        financeStats: {
            totalRevenue: 0,
            totalExpenses: 0,
            netProfit: 0,
            cashFlow: 0,
            outstandingInvoices: 0
        }
    },
    
    // Module state
    state: {
        currentView: 'dashboard', // dashboard, accounts, transactions, invoices, budgets, reports
        selectedAccount: null,
        filters: {
            dateRange: 'month',
            account: 'all',
            type: 'all'
        }
    },
    
    // Initialize module
    init(window) {
        console.log('Initializing Finance Module');
        this.window = window;
        this.loadData();
        this.bindEvents();
        this.updateFinanceStats();
    },
    
    // Load module data
    loadData() {
        this.data.accounts = [
            { id: 'ACC-001', name: 'Cash', type: 'asset', balance: 50000.00 },
            { id: 'ACC-002', name: 'Accounts Receivable', type: 'asset', balance: 25000.00 },
            { id: 'ACC-003', name: 'Inventory', type: 'asset', balance: 45000.00 },
            { id: 'ACC-004', name: 'Accounts Payable', type: 'liability', balance: 15000.00 },
            { id: 'ACC-005', name: 'Sales Revenue', type: 'revenue', balance: 125000.00 }
        ];
        
        this.data.transactions = [
            {
                id: 'TXN-001',
                date: new Date('2024-01-15'),
                description: 'Sale to Ahmed Al-Rashid',
                account: 'Sales Revenue',
                debit: 0,
                credit: 1250.50,
                balance: 1250.50
            },
            {
                id: 'TXN-002',
                date: new Date('2024-01-14'),
                description: 'Purchase from Tech Solutions',
                account: 'Inventory',
                debit: 2500.00,
                credit: 0,
                balance: 2500.00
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
            <div class="finance-module">
                <div class="window-toolbar">
                    <div class="window-toolbar-section">
                        <button class="toolbar-btn nav-btn ${this.state.currentView === 'dashboard' ? 'active' : ''}" data-view="dashboard">
                            <i class="fas fa-tachometer-alt"></i>
                            Dashboard
                        </button>
                        <button class="toolbar-btn nav-btn ${this.state.currentView === 'accounts' ? 'active' : ''}" data-view="accounts">
                            <i class="fas fa-wallet"></i>
                            Accounts
                        </button>
                        <button class="toolbar-btn nav-btn ${this.state.currentView === 'transactions' ? 'active' : ''}" data-view="transactions">
                            <i class="fas fa-exchange-alt"></i>
                            Transactions
                        </button>
                        <button class="toolbar-btn nav-btn ${this.state.currentView === 'invoices' ? 'active' : ''}" data-view="invoices">
                            <i class="fas fa-file-invoice"></i>
                            Invoices
                        </button>
                        <button class="toolbar-btn nav-btn ${this.state.currentView === 'budgets' ? 'active' : ''}" data-view="budgets">
                            <i class="fas fa-chart-pie"></i>
                            Budgets
                        </button>
                        <button class="toolbar-btn nav-btn ${this.state.currentView === 'reports' ? 'active' : ''}" data-view="reports">
                            <i class="fas fa-chart-bar"></i>
                            Reports
                        </button>
                    </div>
                </div>
                
                <div class="finance-content">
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
            case 'accounts':
                return this.renderAccounts();
            case 'transactions':
                return this.renderTransactions();
            case 'invoices':
                return this.renderInvoices();
            case 'budgets':
                return this.renderBudgets();
            case 'reports':
                return this.renderReports();
            default:
                return this.renderDashboard();
        }
    },
    
    // Render dashboard
    renderDashboard() {
        return `
            <div class="finance-dashboard">
                <div class="dashboard-header">
                    <h2>Finance Dashboard</h2>
                    <p>Financial overview and key metrics</p>
                </div>
                
                <div class="finance-stats">
                    <div class="stat-card">
                        <div class="stat-icon">
                            <i class="fas fa-dollar-sign"></i>
                        </div>
                        <div class="stat-info">
                            <div class="stat-value">${Helpers.number.formatCurrency(this.data.financeStats.totalRevenue)}</div>
                            <div class="stat-label">Total Revenue</div>
                        </div>
                    </div>
                    
                    <div class="stat-card">
                        <div class="stat-icon">
                            <i class="fas fa-credit-card"></i>
                        </div>
                        <div class="stat-info">
                            <div class="stat-value">${Helpers.number.formatCurrency(this.data.financeStats.totalExpenses)}</div>
                            <div class="stat-label">Total Expenses</div>
                        </div>
                    </div>
                    
                    <div class="stat-card">
                        <div class="stat-icon">
                            <i class="fas fa-chart-line"></i>
                        </div>
                        <div class="stat-info">
                            <div class="stat-value">${Helpers.number.formatCurrency(this.data.financeStats.netProfit)}</div>
                            <div class="stat-label">Net Profit</div>
                        </div>
                    </div>
                    
                    <div class="stat-card">
                        <div class="stat-icon">
                            <i class="fas fa-water"></i>
                        </div>
                        <div class="stat-info">
                            <div class="stat-value">${Helpers.number.formatCurrency(this.data.financeStats.cashFlow)}</div>
                            <div class="stat-label">Cash Flow</div>
                        </div>
                    </div>
                </div>
                
                <div class="finance-content-grid">
                    <div class="content-section">
                        <h3>Account Balances</h3>
                        <div class="accounts-summary">
                            ${this.data.accounts.map(account => `
                                <div class="account-item">
                                    <div class="account-name">${account.name}</div>
                                    <div class="account-balance">${Helpers.number.formatCurrency(account.balance)}</div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                    
                    <div class="content-section">
                        <h3>Recent Transactions</h3>
                        <div class="transactions-summary">
                            ${this.data.transactions.slice(0, 5).map(transaction => `
                                <div class="transaction-item">
                                    <div class="transaction-description">${transaction.description}</div>
                                    <div class="transaction-amount">${Helpers.number.formatCurrency(transaction.debit || transaction.credit)}</div>
                                    <div class="transaction-date">${Helpers.date.format(transaction.date, 'MM/DD/YYYY')}</div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                </div>
            </div>
        `;
    },
    
    // Render accounts
    renderAccounts() {
        return `
            <div class="accounts-view">
                <div class="view-header">
                    <h2>Chart of Accounts</h2>
                </div>
                
                <div class="accounts-table-container">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Account Name</th>
                                <th>Type</th>
                                <th>Balance</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${this.data.accounts.map(account => `
                                <tr>
                                    <td>${account.name}</td>
                                    <td><span class="account-type ${account.type}">${account.type}</span></td>
                                    <td>${Helpers.number.formatCurrency(account.balance)}</td>
                                    <td>
                                        <div class="action-buttons">
                                            <button class="btn btn-sm btn-ghost" onclick="financeModule.viewAccount('${account.id}')">
                                                <i class="fas fa-eye"></i>
                                            </button>
                                            <button class="btn btn-sm btn-ghost" onclick="financeModule.editAccount('${account.id}')">
                                                <i class="fas fa-edit"></i>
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
    
    // Render transactions
    renderTransactions() {
        return `
            <div class="transactions-view">
                <div class="view-header">
                    <h2>Transactions</h2>
                </div>
                
                <div class="transactions-table-container">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>Description</th>
                                <th>Account</th>
                                <th>Debit</th>
                                <th>Credit</th>
                                <th>Balance</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${this.data.transactions.map(transaction => `
                                <tr>
                                    <td>${Helpers.date.format(transaction.date, 'MM/DD/YYYY')}</td>
                                    <td>${transaction.description}</td>
                                    <td>${transaction.account}</td>
                                    <td>${transaction.debit > 0 ? Helpers.number.formatCurrency(transaction.debit) : '-'}</td>
                                    <td>${transaction.credit > 0 ? Helpers.number.formatCurrency(transaction.credit) : '-'}</td>
                                    <td>${Helpers.number.formatCurrency(transaction.balance)}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    },
    
    // Render invoices
    renderInvoices() {
        return `
            <div class="invoices-view">
                <div class="view-header">
                    <h2>Financial Invoices</h2>
                </div>
                <div class="placeholder-content">
                    <i class="fas fa-file-invoice"></i>
                    <p>Invoice management interface would be displayed here</p>
                </div>
            </div>
        `;
    },
    
    // Render budgets
    renderBudgets() {
        return `
            <div class="budgets-view">
                <div class="view-header">
                    <h2>Budget Management</h2>
                </div>
                <div class="placeholder-content">
                    <i class="fas fa-chart-pie"></i>
                    <p>Budget management interface would be displayed here</p>
                </div>
            </div>
        `;
    },
    
    // Render reports
    renderReports() {
        return `
            <div class="reports-view">
                <div class="view-header">
                    <h2>Financial Reports</h2>
                </div>
                <div class="placeholder-content">
                    <i class="fas fa-chart-bar"></i>
                    <p>Financial reporting interface would be displayed here</p>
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
        const content = this.window.element.querySelector('.finance-content');
        content.innerHTML = this.renderCurrentView();
        this.bindEvents();
    },
    
    // Update finance statistics
    updateFinanceStats() {
        this.data.financeStats.totalRevenue = 125000.00;
        this.data.financeStats.totalExpenses = 75000.00;
        this.data.financeStats.netProfit = this.data.financeStats.totalRevenue - this.data.financeStats.totalExpenses;
        this.data.financeStats.cashFlow = 50000.00;
        this.data.financeStats.outstandingInvoices = 15000.00;
    },
    
    // View account
    viewAccount(accountId) {
        HoorERP.showNotification(`View account ${accountId}`, 'info');
    },
    
    // Edit account
    editAccount(accountId) {
        HoorERP.showNotification(`Edit account ${accountId}`, 'info');
    }
};
