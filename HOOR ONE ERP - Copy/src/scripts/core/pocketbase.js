/**
 * HOOR ONE ERP - PocketBase Integration
 * Handles backend synchronization with PocketBase
 */

class PocketBaseClient {
    constructor() {
        this.baseUrl = 'http://localhost:8090'; // Default PocketBase URL
        this.authToken = null;
        this.isOnline = navigator.onLine;
        this.syncQueue = [];
        this.isInitialized = false;
        
        // Listen for online/offline events
        window.addEventListener('online', () => {
            this.isOnline = true;
            this.processSyncQueue();
        });
        
        window.addEventListener('offline', () => {
            this.isOnline = false;
        });
    }

    // Initialize PocketBase client
    async init(baseUrl = null) {
        if (baseUrl) {
            this.baseUrl = baseUrl;
        }
        
        try {
            // Check if PocketBase is available
            const response = await fetch(`${this.baseUrl}/api/health`, {
                method: 'GET',
                timeout: 5000
            });
            
            if (response.ok) {
                this.isInitialized = true;
                console.log('PocketBase connected successfully');
                
                // Load auth token from storage
                const savedToken = await window.DB.getSetting('pocketbase_auth_token');
                if (savedToken) {
                    this.authToken = savedToken;
                    await this.validateToken();
                }
                
                // Start sync process
                this.startPeriodicSync();
                
                return true;
            }
        } catch (error) {
            console.warn('PocketBase not available, running in offline mode:', error);
            this.isInitialized = false;
        }
        
        return false;
    }

    // Authenticate with PocketBase
    async authenticate(email, password) {
        if (!this.isInitialized || !this.isOnline) {
            throw new Error('PocketBase not available or offline');
        }

        try {
            const response = await fetch(`${this.baseUrl}/api/collections/users/auth-with-password`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    identity: email,
                    password: password
                })
            });

            if (!response.ok) {
                throw new Error('Authentication failed');
            }

            const data = await response.json();
            this.authToken = data.token;
            
            // Save token to IndexedDB
            await window.DB.setSetting('pocketbase_auth_token', this.authToken);
            await window.DB.setSetting('pocketbase_user', data.record);
            
            console.log('Authentication successful');
            return data.record;
        } catch (error) {
            console.error('Authentication error:', error);
            throw error;
        }
    }

    // Validate existing token
    async validateToken() {
        if (!this.authToken || !this.isOnline) return false;

        try {
            const response = await fetch(`${this.baseUrl}/api/collections/users/auth-refresh`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${this.authToken}`,
                    'Content-Type': 'application/json'
                }
            });

            if (response.ok) {
                const data = await response.json();
                this.authToken = data.token;
                await window.DB.setSetting('pocketbase_auth_token', this.authToken);
                return true;
            } else {
                // Token invalid, clear it
                this.authToken = null;
                await window.DB.setSetting('pocketbase_auth_token', null);
                return false;
            }
        } catch (error) {
            console.error('Token validation error:', error);
            return false;
        }
    }

    // Logout
    async logout() {
        this.authToken = null;
        await window.DB.setSetting('pocketbase_auth_token', null);
        await window.DB.setSetting('pocketbase_user', null);
    }

    // Generic API request
    async apiRequest(endpoint, options = {}) {
        if (!this.isInitialized || !this.isOnline) {
            throw new Error('PocketBase not available or offline');
        }

        const url = `${this.baseUrl}/api/${endpoint}`;
        const headers = {
            'Content-Type': 'application/json',
            ...options.headers
        };

        if (this.authToken) {
            headers['Authorization'] = `Bearer ${this.authToken}`;
        }

        const response = await fetch(url, {
            ...options,
            headers
        });

        if (!response.ok) {
            if (response.status === 401) {
                // Token expired, try to refresh
                const refreshed = await this.validateToken();
                if (refreshed) {
                    // Retry with new token
                    headers['Authorization'] = `Bearer ${this.authToken}`;
                    const retryResponse = await fetch(url, {
                        ...options,
                        headers
                    });
                    if (retryResponse.ok) {
                        return retryResponse.json();
                    }
                }
                throw new Error('Authentication required');
            }
            throw new Error(`API request failed: ${response.statusText}`);
        }

        return response.json();
    }

    // Sync data to PocketBase
    async syncToServer(collection, data, action = 'create') {
        if (!this.isOnline) {
            // Add to sync queue for later
            this.addToSyncQueue(collection, data, action);
            return null;
        }

        try {
            let result;
            
            switch (action) {
                case 'create':
                    result = await this.apiRequest(`collections/${collection}/records`, {
                        method: 'POST',
                        body: JSON.stringify(data)
                    });
                    break;
                    
                case 'update':
                    result = await this.apiRequest(`collections/${collection}/records/${data.id}`, {
                        method: 'PATCH',
                        body: JSON.stringify(data)
                    });
                    break;
                    
                case 'delete':
                    result = await this.apiRequest(`collections/${collection}/records/${data.id}`, {
                        method: 'DELETE'
                    });
                    break;
            }
            
            return result;
        } catch (error) {
            console.error('Sync to server failed:', error);
            // Add to sync queue for retry
            this.addToSyncQueue(collection, data, action);
            throw error;
        }
    }

    // Sync data from PocketBase
    async syncFromServer(collection, lastSync = null) {
        if (!this.isOnline) {
            return [];
        }

        try {
            let endpoint = `collections/${collection}/records?perPage=500`;
            
            if (lastSync) {
                endpoint += `&filter=(updated>="${lastSync}")`;
            }
            
            const response = await this.apiRequest(endpoint);
            return response.items || [];
        } catch (error) {
            console.error('Sync from server failed:', error);
            return [];
        }
    }

    // Add item to sync queue
    addToSyncQueue(collection, data, action) {
        this.syncQueue.push({
            collection,
            data,
            action,
            timestamp: new Date().toISOString(),
            attempts: 0
        });
    }

    // Process sync queue
    async processSyncQueue() {
        if (!this.isOnline || this.syncQueue.length === 0) {
            return;
        }

        console.log(`Processing ${this.syncQueue.length} items in sync queue`);
        
        const itemsToProcess = [...this.syncQueue];
        this.syncQueue = [];

        for (const item of itemsToProcess) {
            try {
                await this.syncToServer(item.collection, item.data, item.action);
                console.log(`Synced ${item.action} for ${item.collection}`);
            } catch (error) {
                console.error(`Failed to sync ${item.action} for ${item.collection}:`, error);
                
                // Retry logic
                item.attempts++;
                if (item.attempts < 3) {
                    this.syncQueue.push(item);
                }
            }
        }
    }

    // Full bidirectional sync
    async performFullSync() {
        if (!this.isOnline) {
            console.log('Cannot perform full sync - offline');
            return;
        }

        console.log('Starting full sync...');
        
        try {
            // Get last sync timestamp
            const lastSync = await window.DB.getSetting('last_sync_timestamp');
            
            // Collections to sync
            const collections = ['products', 'customers', 'suppliers', 'sales_orders', 'purchase_orders'];
            
            for (const collection of collections) {
                try {
                    // Sync from server
                    const serverData = await this.syncFromServer(collection, lastSync);
                    
                    // Update local database
                    for (const item of serverData) {
                        const existingItem = await window.DB.read(collection, item.id);
                        
                        if (existingItem) {
                            // Update if server version is newer
                            if (new Date(item.updated) > new Date(existingItem.updated_at)) {
                                await window.DB.update(collection, item.id, {
                                    ...item,
                                    sync_status: 'synced'
                                });
                            }
                        } else {
                            // Create new item
                            await window.DB.create(collection, {
                                ...item,
                                sync_status: 'synced'
                            });
                        }
                    }
                    
                    console.log(`Synced ${serverData.length} items from ${collection}`);
                } catch (error) {
                    console.error(`Error syncing ${collection}:`, error);
                }
            }
            
            // Process local sync queue
            await this.processSyncQueue();
            
            // Update last sync timestamp
            await window.DB.setSetting('last_sync_timestamp', new Date().toISOString());
            
            console.log('Full sync completed');
            
            // Notify UI
            if (window.HoorERP) {
                window.HoorERP.showNotification('Data synchronized successfully', 'success');
            }
            
        } catch (error) {
            console.error('Full sync failed:', error);
            
            if (window.HoorERP) {
                window.HoorERP.showNotification('Sync failed - will retry later', 'warning');
            }
        }
    }

    // Start periodic sync
    startPeriodicSync() {
        // Sync every 5 minutes
        setInterval(() => {
            if (this.isOnline) {
                this.performFullSync();
            }
        }, 5 * 60 * 1000);
        
        // Initial sync
        setTimeout(() => {
            this.performFullSync();
        }, 2000);
    }

    // Get sync status
    async getSyncStatus() {
        const lastSync = await window.DB.getSetting('last_sync_timestamp');
        const pendingItems = await window.DB.getSyncQueue();
        
        return {
            isOnline: this.isOnline,
            isInitialized: this.isInitialized,
            lastSync: lastSync,
            pendingItems: pendingItems.length,
            queueItems: this.syncQueue.length
        };
    }

    // Manual sync trigger
    async triggerSync() {
        if (this.isOnline && this.isInitialized) {
            await this.performFullSync();
        } else {
            throw new Error('Cannot sync - offline or not initialized');
        }
    }

    // Setup PocketBase collections (for initial setup)
    async setupCollections() {
        if (!this.isOnline || !this.authToken) {
            throw new Error('Admin authentication required');
        }

        const collections = [
            {
                name: 'products',
                schema: [
                    { name: 'sku', type: 'text', required: true, options: { min: 1, max: 50 } },
                    { name: 'name', type: 'text', required: true, options: { min: 1, max: 200 } },
                    { name: 'description', type: 'text', options: { max: 1000 } },
                    { name: 'category', type: 'text', required: true },
                    { name: 'price', type: 'number', required: true },
                    { name: 'cost', type: 'number' },
                    { name: 'stock_quantity', type: 'number', required: true },
                    { name: 'min_stock_level', type: 'number' },
                    { name: 'status', type: 'select', options: { values: ['active', 'inactive', 'discontinued'] } },
                    { name: 'supplier_id', type: 'number' },
                    { name: 'barcode', type: 'text' }
                ]
            },
            {
                name: 'customers',
                schema: [
                    { name: 'name', type: 'text', required: true, options: { min: 1, max: 200 } },
                    { name: 'email', type: 'email', required: true },
                    { name: 'phone', type: 'text' },
                    { name: 'address', type: 'text', options: { max: 500 } },
                    { name: 'status', type: 'select', options: { values: ['active', 'inactive'] } },
                    { name: 'credit_limit', type: 'number' },
                    { name: 'payment_terms', type: 'text' }
                ]
            },
            {
                name: 'suppliers',
                schema: [
                    { name: 'name', type: 'text', required: true, options: { min: 1, max: 200 } },
                    { name: 'email', type: 'email', required: true },
                    { name: 'phone', type: 'text' },
                    { name: 'address', type: 'text', options: { max: 500 } },
                    { name: 'status', type: 'select', options: { values: ['active', 'inactive'] } },
                    { name: 'payment_terms', type: 'text' }
                ]
            }
        ];

        for (const collection of collections) {
            try {
                await this.apiRequest('collections', {
                    method: 'POST',
                    body: JSON.stringify(collection)
                });
                console.log(`Created collection: ${collection.name}`);
            } catch (error) {
                if (error.message.includes('already exists')) {
                    console.log(`Collection ${collection.name} already exists`);
                } else {
                    console.error(`Error creating collection ${collection.name}:`, error);
                }
            }
        }
    }
}

// Create global PocketBase instance
window.PB = new PocketBaseClient();

// Initialize PocketBase when DOM is loaded
document.addEventListener('DOMContentLoaded', async () => {
    try {
        // Try to initialize PocketBase
        const initialized = await window.PB.init();
        
        if (initialized) {
            console.log('PocketBase integration ready');
        } else {
            console.log('Running in offline-only mode');
        }
    } catch (error) {
        console.error('PocketBase initialization failed:', error);
    }
});

// Export for module use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = PocketBaseClient;
}