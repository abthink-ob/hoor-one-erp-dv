/**
 * HOOR ONE ERP - Utility Helper Functions
 * Common utility functions used across the application
 */

window.Helpers = {
    // Date and time utilities
    date: {
        // Format date to string
        format(date, format = 'YYYY-MM-DD') {
            if (!date) return '';
            const d = new Date(date);
            
            const year = d.getFullYear();
            const month = String(d.getMonth() + 1).padStart(2, '0');
            const day = String(d.getDate()).padStart(2, '0');
            const hours = String(d.getHours()).padStart(2, '0');
            const minutes = String(d.getMinutes()).padStart(2, '0');
            const seconds = String(d.getSeconds()).padStart(2, '0');
            
            return format
                .replace('YYYY', year)
                .replace('MM', month)
                .replace('DD', day)
                .replace('HH', hours)
                .replace('mm', minutes)
                .replace('ss', seconds);
        },

        // Get relative time (e.g., "2 hours ago")
        getRelativeTime(date) {
            if (!date) return '';
            const now = new Date();
            const past = new Date(date);
            const diffMs = now - past;
            const diffMins = Math.floor(diffMs / 60000);
            const diffHours = Math.floor(diffMins / 60);
            const diffDays = Math.floor(diffHours / 24);

            if (diffMins < 1) return 'Just now';
            if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
            if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
            if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
            
            return this.format(date, 'MM/DD/YYYY');
        },

        // Add days to date
        addDays(date, days) {
            const result = new Date(date);
            result.setDate(result.getDate() + days);
            return result;
        },

        // Get start of day
        startOfDay(date) {
            const result = new Date(date);
            result.setHours(0, 0, 0, 0);
            return result;
        },

        // Get end of day
        endOfDay(date) {
            const result = new Date(date);
            result.setHours(23, 59, 59, 999);
            return result;
        }
    },

    // Number and currency utilities
    number: {
        // Format number with commas
        format(num, decimals = 0) {
            if (isNaN(num)) return '0';
            return Number(num).toLocaleString('en-US', {
                minimumFractionDigits: decimals,
                maximumFractionDigits: decimals
            });
        },

        // Format currency
        formatCurrency(amount, currency = 'USD', locale = 'en-US') {
            if (isNaN(amount)) return '$0.00';
            return new Intl.NumberFormat(locale, {
                style: 'currency',
                currency: currency
            }).format(amount);
        },

        // Parse currency string to number
        parseCurrency(str) {
            if (typeof str !== 'string') return 0;
            return parseFloat(str.replace(/[^0-9.-]+/g, '')) || 0;
        },

        // Calculate percentage
        percentage(value, total, decimals = 1) {
            if (!total || total === 0) return 0;
            return Number(((value / total) * 100).toFixed(decimals));
        },

        // Round to specified decimal places
        round(num, decimals = 2) {
            return Number(Math.round(num + 'e' + decimals) + 'e-' + decimals);
        }
    },

    // String utilities
    string: {
        // Capitalize first letter
        capitalize(str) {
            if (!str) return '';
            return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
        },

        // Convert to title case
        titleCase(str) {
            if (!str) return '';
            return str.replace(/\w\S*/g, (txt) => 
                txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase()
            );
        },

        // Truncate string with ellipsis
        truncate(str, length = 50, suffix = '...') {
            if (!str || str.length <= length) return str;
            return str.substring(0, length) + suffix;
        },

        // Generate random string
        random(length = 8) {
            const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
            let result = '';
            for (let i = 0; i < length; i++) {
                result += chars.charAt(Math.floor(Math.random() * chars.length));
            }
            return result;
        },

        // Slugify string
        slugify(str) {
            if (!str) return '';
            return str
                .toLowerCase()
                .replace(/[^\w\s-]/g, '')
                .replace(/[\s_-]+/g, '-')
                .replace(/^-+|-+$/g, '');
        },

        // Check if string is email
        isEmail(str) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            return emailRegex.test(str);
        },

        // Check if string is phone number
        isPhone(str) {
            const phoneRegex = /^[+]?[1-9][\d]{0,15}$/;
            return phoneRegex.test(str.replace(/[\s\-()]/g, ''));
        }
    },

    // Array utilities
    array: {
        // Remove duplicates from array
        unique(arr) {
            return [...new Set(arr)];
        },

        // Group array by key
        groupBy(arr, key) {
            return arr.reduce((groups, item) => {
                const group = item[key];
                groups[group] = groups[group] || [];
                groups[group].push(item);
                return groups;
            }, {});
        },

        // Sort array by key
        sortBy(arr, key, direction = 'asc') {
            return arr.sort((a, b) => {
                const aVal = a[key];
                const bVal = b[key];
                
                if (direction === 'desc') {
                    return bVal > aVal ? 1 : -1;
                }
                return aVal > bVal ? 1 : -1;
            });
        },

        // Chunk array into smaller arrays
        chunk(arr, size) {
            const chunks = [];
            for (let i = 0; i < arr.length; i += size) {
                chunks.push(arr.slice(i, i + size));
            }
            return chunks;
        },

        // Flatten nested arrays
        flatten(arr) {
            return arr.reduce((flat, item) => 
                flat.concat(Array.isArray(item) ? this.flatten(item) : item), []
            );
        }
    },

    // Object utilities
    object: {
        // Deep clone object
        clone(obj) {
            if (obj === null || typeof obj !== 'object') return obj;
            if (obj instanceof Date) return new Date(obj.getTime());
            if (obj instanceof Array) return obj.map(item => this.clone(item));
            if (typeof obj === 'object') {
                const cloned = {};
                Object.keys(obj).forEach(key => {
                    cloned[key] = this.clone(obj[key]);
                });
                return cloned;
            }
        },

        // Merge objects deeply
        merge(target, ...sources) {
            if (!sources.length) return target;
            const source = sources.shift();

            if (this.isObject(target) && this.isObject(source)) {
                for (const key in source) {
                    if (this.isObject(source[key])) {
                        if (!target[key]) Object.assign(target, { [key]: {} });
                        this.merge(target[key], source[key]);
                    } else {
                        Object.assign(target, { [key]: source[key] });
                    }
                }
            }

            return this.merge(target, ...sources);
        },

        // Check if value is object
        isObject(item) {
            return item && typeof item === 'object' && !Array.isArray(item);
        },

        // Get nested object property
        get(obj, path, defaultValue = undefined) {
            const keys = path.split('.');
            let result = obj;
            
            for (const key of keys) {
                if (result == null || typeof result !== 'object') {
                    return defaultValue;
                }
                result = result[key];
            }
            
            return result !== undefined ? result : defaultValue;
        },

        // Set nested object property
        set(obj, path, value) {
            const keys = path.split('.');
            const lastKey = keys.pop();
            let current = obj;
            
            for (const key of keys) {
                if (!(key in current) || typeof current[key] !== 'object') {
                    current[key] = {};
                }
                current = current[key];
            }
            
            current[lastKey] = value;
        }
    },

    // DOM utilities
    dom: {
        // Create element with attributes and content
        create(tag, attributes = {}, content = '') {
            const element = document.createElement(tag);
            
            Object.keys(attributes).forEach(key => {
                if (key === 'className') {
                    element.className = attributes[key];
                } else if (key.startsWith('on')) {
                    element.addEventListener(key.substring(2).toLowerCase(), attributes[key]);
                } else {
                    element.setAttribute(key, attributes[key]);
                }
            });
            
            if (content) {
                element.innerHTML = content;
            }
            
            return element;
        },

        // Add class to element
        addClass(element, className) {
            if (element && className) {
                element.classList.add(className);
            }
        },

        // Remove class from element
        removeClass(element, className) {
            if (element && className) {
                element.classList.remove(className);
            }
        },

        // Toggle class on element
        toggleClass(element, className) {
            if (element && className) {
                element.classList.toggle(className);
            }
        },

        // Check if element has class
        hasClass(element, className) {
            return element && element.classList.contains(className);
        },

        // Get element by selector
        $(selector) {
            return document.querySelector(selector);
        },

        // Get all elements by selector
        $$(selector) {
            return document.querySelectorAll(selector);
        },

        // Wait for element to exist
        waitFor(selector, timeout = 5000) {
            return new Promise((resolve, reject) => {
                const element = document.querySelector(selector);
                if (element) {
                    resolve(element);
                    return;
                }

                const observer = new MutationObserver((mutations, obs) => {
                    const element = document.querySelector(selector);
                    if (element) {
                        obs.disconnect();
                        resolve(element);
                    }
                });

                observer.observe(document.body, {
                    childList: true,
                    subtree: true
                });

                setTimeout(() => {
                    observer.disconnect();
                    reject(new Error(`Element ${selector} not found within ${timeout}ms`));
                }, timeout);
            });
        }
    },

    // Storage utilities
    storage: {
        // Set item in localStorage
        set(key, value) {
            try {
                localStorage.setItem(key, JSON.stringify(value));
                return true;
            } catch (error) {
                console.error('Error saving to localStorage:', error);
                return false;
            }
        },

        // Get item from localStorage
        get(key, defaultValue = null) {
            try {
                const item = localStorage.getItem(key);
                return item ? JSON.parse(item) : defaultValue;
            } catch (error) {
                console.error('Error reading from localStorage:', error);
                return defaultValue;
            }
        },

        // Remove item from localStorage
        remove(key) {
            try {
                localStorage.removeItem(key);
                return true;
            } catch (error) {
                console.error('Error removing from localStorage:', error);
                return false;
            }
        },

        // Clear all localStorage
        clear() {
            try {
                localStorage.clear();
                return true;
            } catch (error) {
                console.error('Error clearing localStorage:', error);
                return false;
            }
        }
    },

    // Validation utilities
    validation: {
        // Validate required fields
        required(value) {
            return value !== null && value !== undefined && value !== '';
        },

        // Validate minimum length
        minLength(value, min) {
            return typeof value === 'string' && value.length >= min;
        },

        // Validate maximum length
        maxLength(value, max) {
            return typeof value === 'string' && value.length <= max;
        },

        // Validate number range
        range(value, min, max) {
            const num = Number(value);
            return !isNaN(num) && num >= min && num <= max;
        },

        // Validate form data
        validateForm(formData, rules) {
            const errors = {};
            
            Object.keys(rules).forEach(field => {
                const value = formData[field];
                const fieldRules = rules[field];
                
                for (const rule of fieldRules) {
                    if (rule.required && !this.required(value)) {
                        errors[field] = rule.message || `${field} is required`;
                        break;
                    }
                    
                    if (rule.minLength && !this.minLength(value, rule.minLength)) {
                        errors[field] = rule.message || `${field} must be at least ${rule.minLength} characters`;
                        break;
                    }
                    
                    if (rule.maxLength && !this.maxLength(value, rule.maxLength)) {
                        errors[field] = rule.message || `${field} must be no more than ${rule.maxLength} characters`;
                        break;
                    }
                    
                    if (rule.range && !this.range(value, rule.range.min, rule.range.max)) {
                        errors[field] = rule.message || `${field} must be between ${rule.range.min} and ${rule.range.max}`;
                        break;
                    }
                    
                    if (rule.pattern && !rule.pattern.test(value)) {
                        errors[field] = rule.message || `${field} format is invalid`;
                        break;
                    }
                }
            });
            
            return {
                isValid: Object.keys(errors).length === 0,
                errors
            };
        }
    },

    // API utilities
    api: {
        // Make HTTP request
        async request(url, options = {}) {
            const defaultOptions = {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                },
            };

            const config = { ...defaultOptions, ...options };

            try {
                const response = await fetch(url, config);
                
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                
                const contentType = response.headers.get('content-type');
                if (contentType && contentType.includes('application/json')) {
                    return await response.json();
                }
                
                return await response.text();
            } catch (error) {
                console.error('API request failed:', error);
                throw error;
            }
        },

        // GET request
        async get(url, params = {}) {
            const queryString = new URLSearchParams(params).toString();
            const fullUrl = queryString ? `${url}?${queryString}` : url;
            return this.request(fullUrl);
        },

        // POST request
        async post(url, data) {
            return this.request(url, {
                method: 'POST',
                body: JSON.stringify(data),
            });
        },

        // PUT request
        async put(url, data) {
            return this.request(url, {
                method: 'PUT',
                body: JSON.stringify(data),
            });
        },

        // DELETE request
        async delete(url) {
            return this.request(url, {
                method: 'DELETE',
            });
        }
    },

    // Debounce function
    debounce(func, wait, immediate = false) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                timeout = null;
                if (!immediate) func(...args);
            };
            const callNow = immediate && !timeout;
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
            if (callNow) func(...args);
        };
    },

    // Throttle function
    throttle(func, limit) {
        let inThrottle;
        return function(...args) {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    },

    // Generate UUID
    generateUUID() {
        return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
            const r = Math.random() * 16 | 0;
            const v = c === 'x' ? r : (r & 0x3 | 0x8);
            return v.toString(16);
        });
    },

    // Copy text to clipboard
    async copyToClipboard(text) {
        try {
            await navigator.clipboard.writeText(text);
            return true;
        } catch (error) {
            // Fallback for older browsers
            const textArea = document.createElement('textarea');
            textArea.value = text;
            document.body.appendChild(textArea);
            textArea.select();
            try {
                document.execCommand('copy');
                document.body.removeChild(textArea);
                return true;
            } catch (fallbackError) {
                document.body.removeChild(textArea);
                return false;
            }
        }
    },

    // Download file
    downloadFile(data, filename, type = 'text/plain') {
        const blob = new Blob([data], { type });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    },

    // Format file size
    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    },

    // Get file extension
    getFileExtension(filename) {
        return filename.slice((filename.lastIndexOf('.') - 1 >>> 0) + 2);
    },

    // Check if file is image
    isImageFile(filename) {
        const imageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp', 'svg'];
        const extension = this.getFileExtension(filename).toLowerCase();
        return imageExtensions.includes(extension);
    },

    // Sleep/delay function
    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    },

    // Retry function with exponential backoff
    async retry(fn, maxAttempts = 3, delay = 1000) {
        for (let attempt = 1; attempt <= maxAttempts; attempt++) {
            try {
                return await fn();
            } catch (error) {
                if (attempt === maxAttempts) {
                    throw error;
                }
                await this.sleep(delay * Math.pow(2, attempt - 1));
            }
        }
    }
};

// Browser environment - Helpers is available globally as window.Helpers
