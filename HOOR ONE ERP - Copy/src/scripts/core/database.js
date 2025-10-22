/**
 * HOOR ONE ERP - IndexedDB Database Manager
 * Offline-first database implementation using IndexedDB
 */

class DatabaseManager {
    constructor() {
        this.dbName = 'HoorERP_DB';
        this.dbVersion = 1;
        this.db = null;
        this.isInitialized = false;
        
        // Define database schema
        this.stores = {
            // Core business entities
            products: {
                keyPath: 'id',
                autoIncrement: true,
                indexes: [
                    { name: 'sku', keyPath: 'sku', unique: true },
                    { name: 'category', keyPath: 'category' },
                    { name: 'status', keyPath: 'status' }
                ]
            },
            customers: {
                keyPath: 'id',
                autoIncrement: true,
                indexes: [
                    { name: 'email', keyPath: 'email', unique: true },
                    { name: 'phone', keyPath: 'phone' },
                    { name: 'status', keyPath: 'status' }
                ]
            },
            suppliers: {
                keyPath: 'id',
                autoIncrement: true,
                indexes: [
                    { name: 'email', keyPath: 'email', unique: true },
                    { name: 'status', keyPath: 'status' }
                ]
            },
            sales_orders: {
                keyPath: 'id',
                autoIncrement: true,
                indexes: [
                    { name: 'order_number', keyPath: 'order_number', unique: true },
                    { name: 'customer_id', keyPath: 'customer_id' },
                    { name: 'status', keyPath: 'status' },
                    { name: 'date', keyPath: 'date' }
                ]
            },
            purchase_orders: {
                keyPath: 'id',
                autoIncrement: true,
                indexes: [
                    { name: 'order_number', keyPath: 'order_number', unique: true },
                    { name: 'supplier_id', keyPath: 'supplier_id' },
                    { name: 'status', keyPath: 'status' },
                    { name: 'date', keyPath: 'date' }
                ]
            },
            inventory_transactions: {
                keyPath: 'id',
                autoIncrement: true,
                indexes: [
                    { name: 'product_id', keyPath: 'product_id' },
                    { name: 'type', keyPath: 'type' },
                    { name: 'date', keyPath: 'date' }
                ]
            },
            employees: {
                keyPath: 'id',
                autoIncrement: true,
                indexes: [
                    { name: 'email', keyPath: 'email', unique: true },
                    { name: 'employee_id', keyPath: 'employee_id', unique: true },
                    { name: 'department', keyPath: 'department' },
                    { name: 'status', keyPath: 'status' }
                ]
            },
            financial_transactions: {
                keyPath: 'id',
                autoIncrement: true,
                indexes: [
                    { name: 'type', keyPath: 'type' },
                    { name: 'date', keyPath: 'date' },
                    { name: 'account', keyPath: 'account' }
                ]
            },
            // System tables
            settings: {
                keyPath: 'key'
            },
            sync_queue: {
                keyPath: 'id',
                autoIncrement: true,
                indexes: [
                    { name: 'table', keyPath: 'table' },
                    { name: 'action', keyPath: 'action' },
                    { name: 'timestamp', keyPath: 'timestamp' }
                ]
            },
            user_preferences: {
                keyPath: 'user_id'
            }
        };
    }

    // Initialize database
    async init() {
        if (this.isInitialized) return this.db;

        return new Promise((resolve, reject) => {
            const request = indexedDB.open(this.dbName, this.dbVersion);

            request.onerror = () => {
                console.error('Database initialization failed:', request.error);
                reject(request.error);
            };

            request.onsuccess = () => {
                this.db = request.result;
                this.isInitialized = true;
                console.log('Database initialized successfully');
                resolve(this.db);
            };

            request.onupgradeneeded = (event) => {
                const db = event.target.result;
                this.createStores(db);
            };
        });
    }

    // Create object stores
    createStores(db) {
        Object.entries(this.stores).forEach(([storeName, config]) => {
            if (!db.objectStoreNames.contains(storeName)) {
                const store = db.createObjectStore(storeName, {
                    keyPath: config.keyPath,
                    autoIncrement: config.autoIncrement || false
                });

                // Create indexes
                if (config.indexes) {
                    config.indexes.forEach(index => {
                        store.createIndex(index.name, index.keyPath, {
                            unique: index.unique || false
                        });
                    });
                }

                console.log(`Created store: ${storeName}`);
            }
        });
    }

    // Generic CRUD operations
    async create(storeName, data) {
        await this.ensureInitialized();
        
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], 'readwrite');
            const store = transaction.objectStore(storeName);
            
            // Add metadata
            data.created_at = new Date().toISOString();
            data.updated_at = new Date().toISOString();
            data.sync_status = 'pending';
            
            const request = store.add(data);
            
            request.onsuccess = () => {
                const result = { ...data, id: request.result };
                this.addToSyncQueue(storeName, 'create', result);
                resolve(result);
            };
            
            request.onerror = () => reject(request.error);
        });
    }

    async read(storeName, id) {
        await this.ensureInitialized();
        
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], 'readonly');
            const store = transaction.objectStore(storeName);
            const request = store.get(id);
            
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    async update(storeName, id, data) {
        await this.ensureInitialized();
        
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], 'readwrite');
            const store = transaction.objectStore(storeName);
            
            // Get existing record first
            const getRequest = store.get(id);
            
            getRequest.onsuccess = () => {
                const existingData = getRequest.result;
                if (!existingData) {
                    reject(new Error('Record not found'));
                    return;
                }
                
                // Merge data and update metadata
                const updatedData = {
                    ...existingData,
                    ...data,
                    id: id,
                    updated_at: new Date().toISOString(),
                    sync_status: 'pending'
                };
                
                const putRequest = store.put(updatedData);
                
                putRequest.onsuccess = () => {
                    this.addToSyncQueue(storeName, 'update', updatedData);
                    resolve(updatedData);
                };
                
                putRequest.onerror = () => reject(putRequest.error);
            };
            
            getRequest.onerror = () => reject(getRequest.error);
        });
    }

    async delete(storeName, id) {
        await this.ensureInitialized();
        
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], 'readwrite');
            const store = transaction.objectStore(storeName);
            
            // Get record before deletion for sync queue
            const getRequest = store.get(id);
            
            getRequest.onsuccess = () => {
                const record = getRequest.result;
                if (!record) {
                    reject(new Error('Record not found'));
                    return;
                }
                
                const deleteRequest = store.delete(id);
                
                deleteRequest.onsuccess = () => {
                    this.addToSyncQueue(storeName, 'delete', { id, ...record });
                    resolve(true);
                };
                
                deleteRequest.onerror = () => reject(deleteRequest.error);
            };
            
            getRequest.onerror = () => reject(getRequest.error);
        });
    }

    async list(storeName, options = {}) {
        await this.ensureInitialized();
        
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], 'readonly');
            const store = transaction.objectStore(storeName);
            
            let request;
            
            if (options.index) {
                const index = store.index(options.index);
                request = options.value ? 
                    index.getAll(options.value) : 
                    index.getAll();
            } else {
                request = store.getAll();
            }
            
            request.onsuccess = () => {
                let results = request.result;
                
                // Apply filters
                if (options.filter) {
                    results = results.filter(options.filter);
                }
                
                // Apply sorting
                if (options.sort) {
                    results.sort(options.sort);
                }
                
                // Apply pagination
                if (options.limit || options.offset) {
                    const start = options.offset || 0;
                    const end = options.limit ? start + options.limit : undefined;
                    results = results.slice(start, end);
                }
                
                resolve(results);
            };
            
            request.onerror = () => reject(request.error);
        });
    }

    async count(storeName, options = {}) {
        await this.ensureInitialized();
        
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], 'readonly');
            const store = transaction.objectStore(storeName);
            
            let request;
            
            if (options.index && options.value) {
                const index = store.index(options.index);
                request = index.count(options.value);
            } else {
                request = store.count();
            }
            
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    // Search functionality
    async search(storeName, query, fields = []) {
        const records = await this.list(storeName);
        const searchTerm = query.toLowerCase();
        
        return records.filter(record => {
            if (fields.length === 0) {
                // Search all string fields
                return Object.values(record).some(value => 
                    typeof value === 'string' && 
                    value.toLowerCase().includes(searchTerm)
                );
            } else {
                // Search specific fields
                return fields.some(field => {
                    const value = record[field];
                    return typeof value === 'string' && 
                           value.toLowerCase().includes(searchTerm);
                });
            }
        });
    }

    // Sync queue management
    async addToSyncQueue(table, action, data) {
        const syncItem = {
            table,
            action,
            data,
            timestamp: new Date().toISOString(),
            attempts: 0,
            status: 'pending'
        };
        
        const transaction = this.db.transaction(['sync_queue'], 'readwrite');
        const store = transaction.objectStore('sync_queue');
        store.add(syncItem);
    }

    async getSyncQueue() {
        return this.list('sync_queue', {
            filter: item => item.status === 'pending',
            sort: (a, b) => new Date(a.timestamp) - new Date(b.timestamp)
        });
    }

    async markSyncComplete(syncId) {
        return this.update('sync_queue', syncId, { status: 'completed' });
    }

    async markSyncFailed(syncId, error) {
        const syncItem = await this.read('sync_queue', syncId);
        return this.update('sync_queue', syncId, {
            status: 'failed',
            attempts: (syncItem.attempts || 0) + 1,
            last_error: error.message
        });
    }

    // Settings management
    async getSetting(key, defaultValue = null) {
        try {
            const setting = await this.read('settings', key);
            return setting ? setting.value : defaultValue;
        } catch (error) {
            return defaultValue;
        }
    }

    async setSetting(key, value) {
        const setting = {
            key,
            value,
            updated_at: new Date().toISOString()
        };
        
        const transaction = this.db.transaction(['settings'], 'readwrite');
        const store = transaction.objectStore('settings');
        
        return new Promise((resolve, reject) => {
            const request = store.put(setting);
            request.onsuccess = () => resolve(setting);
            request.onerror = () => reject(request.error);
        });
    }

    // User preferences
    async getUserPreferences(userId) {
        try {
            const prefs = await this.read('user_preferences', userId);
            return prefs || {};
        } catch (error) {
            return {};
        }
    }

    async setUserPreferences(userId, preferences) {
        const prefs = {
            user_id: userId,
            ...preferences,
            updated_at: new Date().toISOString()
        };
        
        const transaction = this.db.transaction(['user_preferences'], 'readwrite');
        const store = transaction.objectStore('user_preferences');
        
        return new Promise((resolve, reject) => {
            const request = store.put(prefs);
            request.onsuccess = () => resolve(prefs);
            request.onerror = () => reject(request.error);
        });
    }

    // Utility methods
    async ensureInitialized() {
        if (!this.isInitialized) {
            await this.init();
        }
    }

    async clearStore(storeName) {
        await this.ensureInitialized();
        
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], 'readwrite');
            const store = transaction.objectStore(storeName);
            const request = store.clear();
            
            request.onsuccess = () => resolve(true);
            request.onerror = () => reject(request.error);
        });
    }

    async exportData() {
        const data = {};
        
        for (const storeName of Object.keys(this.stores)) {
            if (storeName !== 'sync_queue') {
                data[storeName] = await this.list(storeName);
            }
        }
        
        return data;
    }

    async importData(data) {
        for (const [storeName, records] of Object.entries(data)) {
            if (this.stores[storeName] && Array.isArray(records)) {
                await this.clearStore(storeName);
                
                for (const record of records) {
                    // Remove sync metadata for import
                    delete record.sync_status;
                    await this.create(storeName, record);
                }
            }
        }
    }

    // Database statistics
    async getStats() {
        const stats = {};
        
        for (const storeName of Object.keys(this.stores)) {
            stats[storeName] = await this.count(storeName);
        }
        
        return stats;
    }
}

// Create global database instance
window.DB = new DatabaseManager();

// Initialize database when DOM is loaded
document.addEventListener('DOMContentLoaded', async () => {
    try {
        await window.DB.init();
        console.log('Database ready');
        
        // Populate with sample data if empty
        const productCount = await window.DB.count('products');
        if (productCount === 0) {
            await window.DB.populateSampleData();
        }
    } catch (error) {
        console.error('Database initialization failed:', error);
    }
});

// Add sample data population method
DatabaseManager.prototype.populateSampleData = async function() {
    console.log('Populating sample data...');
    
    // Sample products
    const sampleProducts = [
        {
            sku: 'LAPTOP001',
            name: 'Business Laptop Pro',
            category: 'Electronics',
            description: 'High-performance laptop for business use',
            price: 1299.99,
            cost: 899.99,
            stock_quantity: 25,
            min_stock_level: 5,
            status: 'active',
            supplier_id: 1,
            barcode: '1234567890123'
        },
        {
            sku: 'MOUSE001',
            name: 'Wireless Mouse',
            category: 'Electronics',
            description: 'Ergonomic wireless mouse',
            price: 29.99,
            cost: 15.99,
            stock_quantity: 150,
            min_stock_level: 20,
            status: 'active',
            supplier_id: 1,
            barcode: '1234567890124'
        },
        {
            sku: 'DESK001',
            name: 'Office Desk',
            category: 'Furniture',
            description: 'Adjustable height office desk',
            price: 399.99,
            cost: 249.99,
            stock_quantity: 12,
            min_stock_level: 3,
            status: 'active',
            supplier_id: 2,
            barcode: '1234567890125'
        }
    ];

    // Sample customers
    const sampleCustomers = [
        {
            name: 'Acme Corporation',
            email: 'contact@acme.com',
            phone: '+1-555-0123',
            address: '123 Business St, City, State 12345',
            status: 'active',
            credit_limit: 10000,
            payment_terms: 'Net 30'
        },
        {
            name: 'Tech Solutions Inc',
            email: 'info@techsolutions.com',
            phone: '+1-555-0124',
            address: '456 Tech Ave, City, State 12346',
            status: 'active',
            credit_limit: 15000,
            payment_terms: 'Net 15'
        }
    ];

    // Sample suppliers
    const sampleSuppliers = [
        {
            name: 'Electronics Wholesale',
            email: 'orders@electronicswholesale.com',
            phone: '+1-555-0200',
            address: '789 Supplier Blvd, City, State 12347',
            status: 'active',
            payment_terms: 'Net 30'
        },
        {
            name: 'Furniture Direct',
            email: 'sales@furnituredirect.com',
            phone: '+1-555-0201',
            address: '321 Furniture Way, City, State 12348',
            status: 'active',
            payment_terms: 'Net 45'
        }
    ];

    try {
        // Add sample data
        for (const product of sampleProducts) {
            await this.create('products', product);
        }
        
        for (const customer of sampleCustomers) {
            await this.create('customers', customer);
        }
        
        for (const supplier of sampleSuppliers) {
            await this.create('suppliers', supplier);
        }
        
        console.log('Sample data populated successfully');
    } catch (error) {
        console.error('Error populating sample data:', error);
    }
};