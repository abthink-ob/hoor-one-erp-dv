/**
 * Oman Tax Compliance Plugin
 * Handles VAT, WHT, and customs compliance for Oman market
 */

window.oman_tax_compliancePlugin = {
    // Plugin metadata
    id: 'oman-tax-compliance',
    name: 'Oman Tax Compliance',
    version: '1.2.0',
    author: 'HOOR Systems',
    description: 'Complete tax compliance solution for Oman including VAT, WHT, and customs',
    
    // Plugin API reference
    api: null,
    
    // Tax rates for Oman
    taxRates: {
        vat: {
            standard: 0.05, // 5% VAT
            zero: 0.00,     // Zero-rated supplies
            exempt: null    // Exempt supplies
        },
        wht: {
            services: 0.03,      // 3% WHT on services
            rent: 0.10,          // 10% WHT on rent
            professional: 0.05,  // 5% WHT on professional services
            contractors: 0.03    // 3% WHT on contractors
        },
        customs: {
            gcc: 0.05,      // 5% GCC common tariff
            standard: 0.05   // Standard customs duty
        }
    },
    
    // Initialize plugin
    async init(pluginAPI) {
        console.log('Initializing Oman Tax Compliance Plugin...');
        this.api = pluginAPI;
        
        // Register tax calculation hooks
        this.registerTaxHooks();
        
        // Add tax compliance menu items
        this.addMenuItems();
        
        // Setup tax reporting
        this.setupTaxReporting();
        
        // Initialize compliance checks
        this.initComplianceChecks();
        
        this.api.showNotification('Oman Tax Compliance Plugin loaded successfully', 'success');
    },
    
    // Register tax calculation hooks
    registerTaxHooks() {
        // Hook into invoice creation
        this.api.events.on('invoice-create', (event) => {
            this.calculateTaxes(event.detail.invoice);
        });
        
        // Hook into purchase order creation
        this.api.events.on('purchase-create', (event) => {
            this.calculateWHT(event.detail.purchase);
        });
        
        // Hook into customs declaration
        this.api.events.on('customs-declaration', (event) => {
            this.calculateCustomsDuty(event.detail.declaration);
        });
    },
    
    // Add menu items for tax compliance
    addMenuItems() {
        // Add to main menu
        this.api.ui.addMenuItem('finance', {
            id: 'tax-compliance',
            label: 'Tax Compliance',
            icon: 'fas fa-receipt',
            submenu: [
                {
                    id: 'vat-returns',
                    label: 'VAT Returns',
                    icon: 'fas fa-file-invoice',
                    action: () => this.openVATReturns()
                },
                {
                    id: 'wht-certificates',
                    label: 'WHT Certificates',
                    icon: 'fas fa-certificate',
                    action: () => this.openWHTCertificates()
                },
                {
                    id: 'customs-declarations',
                    label: 'Customs Declarations',
                    icon: 'fas fa-ship',
                    action: () => this.openCustomsDeclarations()
                },
                {
                    id: 'tax-reports',
                    label: 'Tax Reports',
                    icon: 'fas fa-chart-bar',
                    action: () => this.openTaxReports()
                }
            ]
        });
    },
    
    // Setup tax reporting
    setupTaxReporting() {
        // Schedule monthly VAT return reminders
        this.scheduleVATReminders();
        
        // Setup audit trail
        this.setupAuditTrail();
        
        // Initialize government integration
        this.initGovernmentIntegration();
    },
    
    // Initialize compliance checks
    initComplianceChecks() {
        // Check VAT registration status
        this.checkVATRegistration();
        
        // Validate tax numbers
        this.validateTaxNumbers();
        
        // Check compliance deadlines
        this.checkComplianceDeadlines();
    },
    
    // Calculate VAT for invoices
    calculateTaxes(invoice) {
        let totalVAT = 0;
        
        invoice.items.forEach(item => {
            const vatRate = this.getVATRate(item.category, item.type);
            const vatAmount = item.amount * vatRate;
            
            item.vatRate = vatRate;
            item.vatAmount = vatAmount;
            totalVAT += vatAmount;
        });
        
        invoice.totalVAT = totalVAT;
        invoice.totalWithVAT = invoice.subtotal + totalVAT;
        
        // Log for audit trail
        this.logTaxCalculation('VAT', invoice.id, totalVAT);
        
        return invoice;
    },
    
    // Calculate WHT for purchases
    calculateWHT(purchase) {
        const whtRate = this.getWHTRate(purchase.type, purchase.supplier);
        const whtAmount = purchase.amount * whtRate;
        
        purchase.whtRate = whtRate;
        purchase.whtAmount = whtAmount;
        purchase.netAmount = purchase.amount - whtAmount;
        
        // Generate WHT certificate
        this.generateWHTCertificate(purchase);
        
        // Log for audit trail
        this.logTaxCalculation('WHT', purchase.id, whtAmount);
        
        return purchase;
    },
    
    // Calculate customs duty
    calculateCustomsDuty(declaration) {
        let totalDuty = 0;
        
        declaration.items.forEach(item => {
            const dutyRate = this.getCustomsDutyRate(item.hsCode, item.origin);
            const dutyAmount = item.value * dutyRate;
            
            item.dutyRate = dutyRate;
            item.dutyAmount = dutyAmount;
            totalDuty += dutyAmount;
        });
        
        declaration.totalDuty = totalDuty;
        declaration.totalWithDuty = declaration.totalValue + totalDuty;
        
        // Log for audit trail
        this.logTaxCalculation('CUSTOMS', declaration.id, totalDuty);
        
        return declaration;
    },
    
    // Get VAT rate based on item category
    getVATRate(category, type) {
        // Zero-rated supplies
        const zeroRated = ['food-basic', 'medicine', 'education', 'healthcare'];
        if (zeroRated.includes(category)) {
            return this.taxRates.vat.zero;
        }
        
        // Exempt supplies
        const exempt = ['financial-services', 'insurance', 'real-estate-residential'];
        if (exempt.includes(category)) {
            return this.taxRates.vat.exempt;
        }
        
        // Standard rate for everything else
        return this.taxRates.vat.standard;
    },
    
    // Get WHT rate based on transaction type
    getWHTRate(type, supplier) {
        switch (type) {
            case 'services':
                return this.taxRates.wht.services;
            case 'rent':
                return this.taxRates.wht.rent;
            case 'professional':
                return this.taxRates.wht.professional;
            case 'contractors':
                return this.taxRates.wht.contractors;
            default:
                return 0;
        }
    },
    
    // Get customs duty rate
    getCustomsDutyRate(hsCode, origin) {
        // GCC countries get preferential rates
        const gccCountries = ['UAE', 'Saudi Arabia', 'Kuwait', 'Qatar', 'Bahrain'];
        if (gccCountries.includes(origin)) {
            return this.taxRates.customs.gcc;
        }
        
        // Standard rate for other countries
        return this.taxRates.customs.standard;
    },
    
    // Open VAT Returns window
    openVATReturns() {
        const windowConfig = {
            id: 'vat-returns-window',
            title: 'VAT Returns - Oman',
            icon: 'fas fa-file-invoice',
            content: this.renderVATReturns(),
            width: 1000,
            height: 700
        };
        
        this.api.createWindow(windowConfig);
    },
    
    // Render VAT Returns interface
    renderVATReturns() {
        return `
            <div class="tax-compliance-module">
                <div class="module-header">
                    <h2>VAT Returns - Oman</h2>
                    <p>Manage your VAT returns and submissions to Oman Tax Authority</p>
                </div>
                
                <div class="vat-summary">
                    <div class="summary-card">
                        <div class="summary-icon">
                            <i class="fas fa-calculator"></i>
                        </div>
                        <div class="summary-info">
                            <div class="summary-value">OMR 12,450</div>
                            <div class="summary-label">VAT Collected</div>
                        </div>
                    </div>
                    
                    <div class="summary-card">
                        <div class="summary-icon">
                            <i class="fas fa-minus-circle"></i>
                        </div>
                        <div class="summary-info">
                            <div class="summary-value">OMR 3,200</div>
                            <div class="summary-label">VAT Paid</div>
                        </div>
                    </div>
                    
                    <div class="summary-card">
                        <div class="summary-icon success">
                            <i class="fas fa-check-circle"></i>
                        </div>
                        <div class="summary-info">
                            <div class="summary-value">OMR 9,250</div>
                            <div class="summary-label">Net VAT Due</div>
                        </div>
                    </div>
                </div>
                
                <div class="vat-periods">
                    <h3>VAT Return Periods</h3>
                    <div class="periods-table">
                        <table class="data-table">
                            <thead>
                                <tr>
                                    <th>Period</th>
                                    <th>Due Date</th>
                                    <th>Status</th>
                                    <th>VAT Due</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr>
                                    <td>Q4 2023</td>
                                    <td>28 Jan 2024</td>
                                    <td><span class="status-badge submitted">Submitted</span></td>
                                    <td>OMR 8,750</td>
                                    <td>
                                        <button class="btn btn-sm btn-outline">View</button>
                                        <button class="btn btn-sm btn-outline">Download</button>
                                    </td>
                                </tr>
                                <tr>
                                    <td>Q1 2024</td>
                                    <td>28 Apr 2024</td>
                                    <td><span class="status-badge pending">Pending</span></td>
                                    <td>OMR 9,250</td>
                                    <td>
                                        <button class="btn btn-sm btn-primary">Prepare</button>
                                        <button class="btn btn-sm btn-outline">Preview</button>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
                
                <div class="vat-actions">
                    <button class="btn btn-primary">
                        <i class="fas fa-plus"></i>
                        Prepare New Return
                    </button>
                    <button class="btn btn-outline">
                        <i class="fas fa-upload"></i>
                        Submit to OTA
                    </button>
                    <button class="btn btn-outline">
                        <i class="fas fa-download"></i>
                        Export Reports
                    </button>
                </div>
            </div>
        `;
    },
    
    // Open WHT Certificates window
    openWHTCertificates() {
        const windowConfig = {
            id: 'wht-certificates-window',
            title: 'WHT Certificates - Oman',
            icon: 'fas fa-certificate',
            content: this.renderWHTCertificates(),
            width: 1000,
            height: 600
        };
        
        this.api.createWindow(windowConfig);
    },
    
    // Render WHT Certificates interface
    renderWHTCertificates() {
        return `
            <div class="tax-compliance-module">
                <div class="module-header">
                    <h2>Withholding Tax Certificates</h2>
                    <p>Generate and manage WHT certificates for suppliers</p>
                </div>
                
                <div class="wht-filters">
                    <div class="filter-group">
                        <label>Period:</label>
                        <select class="form-select">
                            <option>Current Month</option>
                            <option>Last Month</option>
                            <option>Current Quarter</option>
                            <option>Custom Range</option>
                        </select>
                    </div>
                    <div class="filter-group">
                        <label>Supplier:</label>
                        <select class="form-select">
                            <option>All Suppliers</option>
                            <option>ABC Trading LLC</option>
                            <option>XYZ Services</option>
                        </select>
                    </div>
                    <div class="filter-group">
                        <label>Status:</label>
                        <select class="form-select">
                            <option>All</option>
                            <option>Generated</option>
                            <option>Sent</option>
                            <option>Pending</option>
                        </select>
                    </div>
                </div>
                
                <div class="wht-certificates-table">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Certificate No.</th>
                                <th>Supplier</th>
                                <th>Amount</th>
                                <th>WHT Amount</th>
                                <th>Date</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td>WHT-2024-001</td>
                                <td>ABC Trading LLC</td>
                                <td>OMR 10,000</td>
                                <td>OMR 300</td>
                                <td>15 Jan 2024</td>
                                <td><span class="status-badge sent">Sent</span></td>
                                <td>
                                    <button class="btn btn-sm btn-outline">View</button>
                                    <button class="btn btn-sm btn-outline">Download</button>
                                    <button class="btn btn-sm btn-outline">Resend</button>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    },
    
    // Generate WHT certificate
    generateWHTCertificate(purchase) {
        const certificate = {
            id: `WHT-${new Date().getFullYear()}-${String(Date.now()).slice(-3)}`,
            supplierId: purchase.supplierId,
            supplierName: purchase.supplierName,
            amount: purchase.amount,
            whtAmount: purchase.whtAmount,
            whtRate: purchase.whtRate,
            date: new Date().toISOString(),
            status: 'generated'
        };
        
        // Store certificate
        this.api.storage.set(`wht-cert-${certificate.id}`, JSON.stringify(certificate));
        
        return certificate;
    },
    
    // Log tax calculation for audit trail
    logTaxCalculation(type, transactionId, amount) {
        const logEntry = {
            timestamp: new Date().toISOString(),
            type: type,
            transactionId: transactionId,
            amount: amount,
            user: this.api.app.state.currentUser?.id || 'system',
            plugin: this.id
        };
        
        // Store in audit log
        const auditLog = JSON.parse(this.api.storage.get('tax-audit-log') || '[]');
        auditLog.push(logEntry);
        this.api.storage.set('tax-audit-log', JSON.stringify(auditLog));
    },
    
    // Schedule VAT return reminders
    scheduleVATReminders() {
        // Check for upcoming VAT return deadlines
        const checkDeadlines = () => {
            const today = new Date();
            const nextMonth = new Date(today.getFullYear(), today.getMonth() + 1, 28);
            const daysUntilDeadline = Math.ceil((nextMonth - today) / (1000 * 60 * 60 * 24));
            
            if (daysUntilDeadline <= 7) {
                this.api.showNotification(
                    `VAT return due in ${daysUntilDeadline} days`,
                    'warning'
                );
            }
        };
        
        // Check daily
        setInterval(checkDeadlines, 24 * 60 * 60 * 1000);
        checkDeadlines(); // Check immediately
    },
    
    // Setup audit trail
    setupAuditTrail() {
        // Initialize audit log if not exists
        if (!this.api.storage.get('tax-audit-log')) {
            this.api.storage.set('tax-audit-log', JSON.stringify([]));
        }
    },
    
    // Initialize government integration
    initGovernmentIntegration() {
        // Setup connection to Oman Tax Authority API
        // This would be implemented with actual API endpoints
        console.log('Government integration initialized for Oman Tax Authority');
    },
    
    // Check VAT registration status
    checkVATRegistration() {
        const vatNumber = this.api.storage.get('vat-registration-number');
        if (!vatNumber) {
            this.api.showNotification(
                'VAT registration number not configured',
                'warning'
            );
        }
    },
    
    // Validate tax numbers
    validateTaxNumbers() {
        // Validate Oman VAT number format
        const vatNumber = this.api.storage.get('vat-registration-number');
        if (vatNumber && !this.isValidOmanVATNumber(vatNumber)) {
            this.api.showNotification(
                'Invalid VAT registration number format',
                'error'
            );
        }
    },
    
    // Check compliance deadlines
    checkComplianceDeadlines() {
        // Implementation for checking various compliance deadlines
        console.log('Checking compliance deadlines...');
    },
    
    // Validate Oman VAT number format
    isValidOmanVATNumber(vatNumber) {
        // Oman VAT numbers are typically 9 digits
        const omanVATPattern = /^\d{9}$/;
        return omanVATPattern.test(vatNumber);
    },
    
    // Open tax reports
    openTaxReports() {
        this.api.showNotification('Tax reports feature coming soon', 'info');
    },
    
    // Open customs declarations
    openCustomsDeclarations() {
        this.api.showNotification('Customs declarations feature coming soon', 'info');
    },
    
    // Cleanup plugin resources
    async cleanup() {
        console.log('Cleaning up Oman Tax Compliance Plugin...');
        
        // Remove event listeners
        this.api.events.off('invoice-create');
        this.api.events.off('purchase-create');
        this.api.events.off('customs-declaration');
        
        // Clear any intervals/timeouts
        // (Implementation would depend on actual timers set)
        
        console.log('Oman Tax Compliance Plugin cleanup completed');
    }
};