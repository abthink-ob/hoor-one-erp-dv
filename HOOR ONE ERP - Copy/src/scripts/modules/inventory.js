/**
 * HOOR ONE ERP - Inventory Management Module
 * Handles product inventory, stock management, and warehouse operations
 */

window.inventoryModule = {
    title: 'Inventory Management',
    icon: 'fas fa-boxes',
    defaultWidth: 1000,
    defaultHeight: 700,
    
    // Module data
    data: {
        products: [],
        categories: [],
        warehouses: [],
        stockMovements: []
    },
    
    // Initialize module
    async init(window) {
        console.log('Initializing Inventory Module');
        this.windowElement = window;
        await this.loadData();
        this.bindEvents(window);
        this.refreshDisplay();
    },
    
    // Load module data from IndexedDB
    async loadData() {
        try {
            // Load products from database
            this.data.products = await window.DB.list('products');
            
            // Load other data (categories and warehouses would be separate tables in a real app)
            this.data.categories = [
                { id: 1, name: 'Electronics', description: 'Electronic devices and accessories' },
                { id: 2, name: 'Furniture', description: 'Office and home furniture' },
                { id: 3, name: 'Supplies', description: 'Office supplies and consumables' }
            ];
            
            this.data.warehouses = [
                { id: 1, name: 'Main Warehouse', location: 'New York', capacity: 10000 },
                { id: 2, name: 'West Coast Hub', location: 'Los Angeles', capacity: 5000 }
            ];
            
            console.log(`Loaded ${this.data.products.length} products from database`);
        } catch (error) {
            console.error('Error loading inventory data:', error);
            HoorERP.showNotification('Error loading inventory data', 'error');
        }
    },
    
    // Bind module events
    bindEvents(window) {
        const content = window.element.querySelector('.window-content');
        
        // Add product button
        content.addEventListener('click', (e) => {
            if (e.target.classList.contains('add-product-btn')) {
                this.showAddProductModal();
            }
            
            if (e.target.classList.contains('edit-product-btn')) {
                const productId = parseInt(e.target.dataset.productId);
                this.showEditProductModal(productId);
            }
            
            if (e.target.classList.contains('delete-product-btn')) {
                const productId = parseInt(e.target.dataset.productId);
                this.deleteProduct(productId);
            }
        });
        
        // Search functionality
        const searchInput = content.querySelector('.inventory-search');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.filterProducts(e.target.value);
            });
        }
    },
    
    // Render module content
    render() {
        return `
            <div class="inventory-module">
                <div class="window-toolbar">
                    <div class="window-toolbar-section">
                        <button class="toolbar-btn add-product-btn">
                            <i class="fas fa-plus"></i>
                            Add Product
                        </button>
                        <button class="toolbar-btn">
                            <i class="fas fa-upload"></i>
                            Import
                        </button>
                        <button class="toolbar-btn">
                            <i class="fas fa-download"></i>
                            Export
                        </button>
                    </div>
                    <div class="window-toolbar-separator"></div>
                    <div class="window-toolbar-section">
                        <div class="search-input-container">
                            <i class="fas fa-search search-icon"></i>
                            <input type="text" class="form-input inventory-search" placeholder="Search products...">
                        </div>
                    </div>
                </div>
                
                <div class="inventory-content">
                    <div class="inventory-stats">
                        <div class="stat-card">
                            <div class="stat-icon">
                                <i class="fas fa-boxes"></i>
                            </div>
                            <div class="stat-info">
                                <div class="stat-value">${this.data.products.length}</div>
                                <div class="stat-label">Total Products</div>
                            </div>
                        </div>
                        
                        <div class="stat-card">
                            <div class="stat-icon warning">
                                <i class="fas fa-exclamation-triangle"></i>
                            </div>
                            <div class="stat-info">
                                <div class="stat-value">${this.getLowStockCount()}</div>
                                <div class="stat-label">Low Stock Items</div>
                            </div>
                        </div>
                        
                        <div class="stat-card">
                            <div class="stat-icon success">
                                <i class="fas fa-dollar-sign"></i>
                            </div>
                            <div class="stat-info">
                                <div class="stat-value">$${this.getTotalValue().toLocaleString()}</div>
                                <div class="stat-label">Total Value</div>
                            </div>
                        </div>
                        
                        <div class="stat-card">
                            <div class="stat-icon">
                                <i class="fas fa-warehouse"></i>
                            </div>
                            <div class="stat-info">
                                <div class="stat-value">${this.data.warehouses.length}</div>
                                <div class="stat-label">Warehouses</div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="inventory-table-container">
                        <table class="data-table">
                            <thead>
                                <tr>
                                    <th>SKU</th>
                                    <th>Product Name</th>
                                    <th>Category</th>
                                    <th>Stock</th>
                                    <th>Price</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody id="inventory-table-body">
                                ${this.renderProductRows()}
                            </tbody>
                        </table>
                    </div>
                </div>
                
                <div class="window-status-bar">
                    <div class="status-section">
                        <div class="status-item">
                            <div class="status-indicator"></div>
                            <span>Connected</span>
                        </div>
                        <div class="status-item">
                            <span>Last updated: ${new Date().toLocaleTimeString()}</span>
                        </div>
                    </div>
                    <div class="status-section">
                        <span>${this.data.products.length} items</span>
                    </div>
                </div>
            </div>
        `;
    },
    
    // Render product table rows
    renderProductRows() {
        return this.renderProductRowsForProducts(this.data.products);
    },
    
    // Get low stock count
    getLowStockCount() {
        return this.data.products.filter(p => (p.stock_quantity || 0) <= (p.min_stock_level || 0)).length;
    },
    
    // Get total inventory value
    getTotalValue() {
        return this.data.products.reduce((total, product) => total + ((product.stock_quantity || 0) * (product.price || 0)), 0);
    },
    
    // Refresh display after data changes
    refreshDisplay() {
        if (!this.windowElement) return;
        
        const content = this.windowElement.element.querySelector('.window-content');
        if (content) {
            // Update stats
            const statValues = content.querySelectorAll('.stat-value');
            if (statValues.length >= 4) {
                statValues[0].textContent = this.data.products.length;
                statValues[1].textContent = this.getLowStockCount();
                statValues[2].textContent = `$${this.getTotalValue().toLocaleString()}`;
                statValues[3].textContent = this.data.warehouses.length;
            }
            
            // Update table
            const tbody = content.querySelector('#inventory-table-body');
            if (tbody) {
                tbody.innerHTML = this.renderProductRows();
            }
            
            // Update status bar
            const statusItems = content.querySelectorAll('.status-section span');
            if (statusItems.length > 0) {
                statusItems[statusItems.length - 1].textContent = `${this.data.products.length} items`;
            }
        }
    },

    // Filter products
    async filterProducts(query) {
        const tbody = document.getElementById('inventory-table-body');
        if (!tbody) return;
        
        let filteredProducts;
        
        if (query.trim() === '') {
            // Show all products
            filteredProducts = this.data.products;
        } else {
            // Search in database
            filteredProducts = await window.DB.search('products', query, ['name', 'sku', 'category']);
        }
        
        tbody.innerHTML = this.renderProductRowsForProducts(filteredProducts);
    },
    
    // Render product rows for specific products
    renderProductRowsForProducts(products) {
        return products.map(product => `
            <tr>
                <td><code>${product.sku}</code></td>
                <td>
                    <div class="product-info">
                        <strong>${product.name}</strong>
                    </div>
                </td>
                <td><span class="category-badge">${product.category}</span></td>
                <td>
                    <span class="stock-badge ${product.stock_quantity <= product.min_stock_level ? 'low-stock' : ''}">${product.stock_quantity}</span>
                </td>
                <td>$${product.price.toFixed(2)}</td>
                <td>
                    <span class="status-badge ${product.stock_quantity > product.min_stock_level ? 'in-stock' : 'low-stock'}">
                        ${product.stock_quantity > product.min_stock_level ? 'In Stock' : 'Low Stock'}
                    </span>
                </td>
                <td>
                    <div class="action-buttons">
                        <button class="btn btn-sm btn-ghost edit-product-btn" data-product-id="${product.id}">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-sm btn-ghost delete-product-btn" data-product-id="${product.id}">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');
    },
    
    // Show add product modal
    showAddProductModal() {
        HoorERP.showNotification('Add Product modal would open here', 'info');
    },
    
    // Show edit product modal
    showEditProductModal(productId) {
        const product = this.data.products.find(p => p.id === productId);
        if (product) {
            HoorERP.showNotification(`Edit ${product.name} modal would open here`, 'info');
        }
    },
    
    // Delete product
    async deleteProduct(productId) {
        if (confirm('Are you sure you want to delete this product?')) {
            try {
                await window.DB.delete('products', productId);
                
                // Remove from local data
                this.data.products = this.data.products.filter(p => p.id !== productId);
                
                HoorERP.showNotification('Product deleted successfully', 'success');
                
                // Refresh the display
                this.refreshDisplay();
            } catch (error) {
                console.error('Error deleting product:', error);
                HoorERP.showNotification('Error deleting product', 'error');
            }
        }
    }
};