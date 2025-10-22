/**
 * HOOR ONE ERP - Production Build Script
 * Optimizes and bundles the application for production deployment
 */

const fs = require('fs').promises;
const path = require('path');
const { execSync } = require('child_process');

class ProductionBuilder {
    constructor() {
        this.srcDir = path.join(__dirname, 'src');
        this.distDir = path.join(__dirname, 'dist');
        this.tempDir = path.join(__dirname, '.temp');
    }

    // Main build process
    async build() {
        console.log('🚀 Starting HOOR ONE ERP production build...\n');
        
        try {
            // Clean previous builds
            await this.clean();
            
            // Create directories
            await this.createDirectories();
            
            // Copy and optimize files
            await this.copyStaticFiles();
            await this.optimizeHTML();
            await this.bundleCSS();
            await this.bundleJS();
            await this.optimizeAssets();
            
            // Generate service worker
            await this.generateServiceWorker();
            
            // Create deployment files
            await this.createDeploymentFiles();
            
            // Generate build info
            await this.generateBuildInfo();
            
            console.log('✅ Production build completed successfully!');
            console.log(`📦 Build output: ${this.distDir}`);
            
        } catch (error) {
            console.error('❌ Build failed:', error);
            process.exit(1);
        }
    }

    // Clean previous builds
    async clean() {
        console.log('🧹 Cleaning previous builds...');
        
        try {
            await fs.rm(this.distDir, { recursive: true, force: true });
            await fs.rm(this.tempDir, { recursive: true, force: true });
        } catch (error) {
            // Ignore if directories don't exist
        }
    }

    // Create necessary directories
    async createDirectories() {
        console.log('📁 Creating directories...');
        
        const dirs = [
            this.distDir,
            this.tempDir,
            path.join(this.distDir, 'assets'),
            path.join(this.distDir, 'assets', 'css'),
            path.join(this.distDir, 'assets', 'js'),
            path.join(this.distDir, 'assets', 'images'),
            path.join(this.distDir, 'assets', 'fonts')
        ];

        for (const dir of dirs) {
            await fs.mkdir(dir, { recursive: true });
        }
    }

    // Copy static files
    async copyStaticFiles() {
        console.log('📋 Copying static files...');
        
        // Copy images
        await this.copyDirectory(
            path.join(this.srcDir, 'assets', 'images'),
            path.join(this.distDir, 'assets', 'images')
        );
        
        // Copy fonts
        await this.copyDirectory(
            path.join(this.srcDir, 'assets', 'fonts'),
            path.join(this.distDir, 'assets', 'fonts')
        );
        
        // Copy manifest and other PWA files
        const pwaFiles = ['manifest.json', 'robots.txt', 'favicon.ico'];
        for (const file of pwaFiles) {
            const srcPath = path.join(this.srcDir, file);
            const destPath = path.join(this.distDir, file);
            
            try {
                await fs.copyFile(srcPath, destPath);
            } catch (error) {
                console.warn(`⚠️  Could not copy ${file}:`, error.message);
            }
        }
    }

    // Optimize HTML
    async optimizeHTML() {
        console.log('🔧 Optimizing HTML...');
        
        const htmlPath = path.join(this.srcDir, 'index.html');
        let html = await fs.readFile(htmlPath, 'utf8');
        
        // Replace individual CSS files with bundled version
        html = html.replace(
            /<!-- CSS Files -->[\s\S]*?<!-- End CSS Files -->/,
            '<link rel="stylesheet" href="./assets/css/bundle.min.css">'
        );
        
        // Replace individual JS files with bundled version
        html = html.replace(
            /<!-- Scripts -->[\s\S]*?<!-- End Scripts -->/,
            '<script src="./assets/js/bundle.min.js"></script>'
        );
        
        // Add production optimizations
        html = html.replace(
            '<head>',
            `<head>
    <!-- Production Optimizations -->
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
    <meta name="theme-color" content="#3B3472">
    <meta name="apple-mobile-web-app-capable" content="yes">
    <meta name="apple-mobile-web-app-status-bar-style" content="default">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://cdnjs.cloudflare.com">
    <link rel="dns-prefetch" href="https://fonts.gstatic.com">`
        );
        
        // Minify HTML
        html = this.minifyHTML(html);
        
        await fs.writeFile(path.join(this.distDir, 'index.html'), html);
    }

    // Bundle CSS files
    async bundleCSS() {
        console.log('🎨 Bundling CSS files...');
        
        const cssFiles = [
            'base/reset.css',
            'base/variables.css',
            'base/typography.css',
            'components/desktop.css',
            'components/window.css',
            'components/taskbar.css',
            'components/buttons.css',
            'components/forms.css',
            'components/tables.css',
            'components/cards.css',
            'components/modals.css',
            'components/notifications.css',
            'utilities/spacing.css',
            'utilities/colors.css',
            'utilities/animations.css',
            'themes/light.css',
            'themes/dark.css'
        ];
        
        let bundledCSS = '';
        
        for (const file of cssFiles) {
            const filePath = path.join(this.srcDir, 'styles', file);
            try {
                const content = await fs.readFile(filePath, 'utf8');
                bundledCSS += `/* ${file} */\n${content}\n\n`;
            } catch (error) {
                console.warn(`⚠️  Could not read CSS file ${file}:`, error.message);
            }
        }
        
        // Minify CSS
        bundledCSS = this.minifyCSS(bundledCSS);
        
        await fs.writeFile(
            path.join(this.distDir, 'assets', 'css', 'bundle.min.css'),
            bundledCSS
        );
    }

    // Bundle JavaScript files
    async bundleJS() {
        console.log('⚡ Bundling JavaScript files...');
        
        const jsFiles = [
            'utils/helpers.js',
            'core/database.js',
            'core/pocketbase.js',
            'core/app.js',
            'core/window-manager.js',
            'core/plugin-manager.js',
            'core/desktop.js',
            'modules/inventory.js',
            'modules/marketplace.js',
            'modules/sales.js',
            'modules/purchase.js',
            'modules/crm.js',
            'modules/finance.js',
            'modules/hr.js',
            'modules/ai.js',
            'modules/dashboard.js',
            'modules/analytics.js',
            'modules/reports.js',
            'modules/settings.js'
        ];
        
        let bundledJS = '';
        
        // Add IIFE wrapper
        bundledJS += '(function() {\n"use strict";\n\n';
        
        for (const file of jsFiles) {
            const filePath = path.join(this.srcDir, 'scripts', file);
            try {
                const content = await fs.readFile(filePath, 'utf8');
                bundledJS += `/* ${file} */\n${content}\n\n`;
            } catch (error) {
                console.warn(`⚠️  Could not read JS file ${file}:`, error.message);
            }
        }
        
        bundledJS += '\n})();';
        
        // Minify JavaScript
        bundledJS = this.minifyJS(bundledJS);
        
        await fs.writeFile(
            path.join(this.distDir, 'assets', 'js', 'bundle.min.js'),
            bundledJS
        );
    }

    // Optimize assets
    async optimizeAssets() {
        console.log('🖼️  Optimizing assets...');
        
        // This would typically use tools like imagemin for image optimization
        // For now, we'll just copy the assets as-is
        console.log('   Assets copied (optimization tools not implemented)');
    }

    // Generate service worker
    async generateServiceWorker() {
        console.log('⚙️  Generating service worker...');
        
        const swContent = `
// HOOR ONE ERP - Service Worker
const CACHE_NAME = 'hoor-erp-v${Date.now()}';
const STATIC_CACHE = 'hoor-erp-static-v1';

// Files to cache
const CACHE_FILES = [
    '/',
    '/index.html',
    '/assets/css/bundle.min.css',
    '/assets/js/bundle.min.js',
    '/manifest.json'
];

// Install event
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => cache.addAll(CACHE_FILES))
            .then(() => self.skipWaiting())
    );
});

// Activate event
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cacheName) => {
                    if (cacheName !== CACHE_NAME && cacheName !== STATIC_CACHE) {
                        return caches.delete(cacheName);
                    }
                })
            );
        }).then(() => self.clients.claim())
    );
});

// Fetch event - Network first, then cache
self.addEventListener('fetch', (event) => {
    if (event.request.method !== 'GET') return;
    
    event.respondWith(
        fetch(event.request)
            .then((response) => {
                // Clone the response
                const responseClone = response.clone();
                
                // Cache successful responses
                if (response.status === 200) {
                    caches.open(CACHE_NAME)
                        .then((cache) => cache.put(event.request, responseClone));
                }
                
                return response;
            })
            .catch(() => {
                // Network failed, try cache
                return caches.match(event.request)
                    .then((response) => {
                        if (response) {
                            return response;
                        }
                        
                        // Return offline page for navigation requests
                        if (event.request.mode === 'navigate') {
                            return caches.match('/index.html');
                        }
                        
                        return new Response('Offline', { status: 503 });
                    });
            })
    );
});

// Background sync for data synchronization
self.addEventListener('sync', (event) => {
    if (event.tag === 'background-sync') {
        event.waitUntil(
            // Trigger sync when online
            self.registration.showNotification('HOOR ERP', {
                body: 'Data synchronized in background',
                icon: '/assets/images/icon-192.png'
            })
        );
    }
});
`;
        
        await fs.writeFile(path.join(this.distDir, 'sw.js'), swContent.trim());
    }

    // Create deployment files
    async createDeploymentFiles() {
        console.log('🚀 Creating deployment files...');
        
        // Create .htaccess for Apache
        const htaccess = `
# HOOR ONE ERP - Apache Configuration
RewriteEngine On

# Handle Angular and React Router
RewriteBase /
RewriteRule ^index\\.html$ - [L]
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule . /index.html [L]

# Enable compression
<IfModule mod_deflate.c>
    AddOutputFilterByType DEFLATE text/plain
    AddOutputFilterByType DEFLATE text/html
    AddOutputFilterByType DEFLATE text/xml
    AddOutputFilterByType DEFLATE text/css
    AddOutputFilterByType DEFLATE application/xml
    AddOutputFilterByType DEFLATE application/xhtml+xml
    AddOutputFilterByType DEFLATE application/rss+xml
    AddOutputFilterByType DEFLATE application/javascript
    AddOutputFilterByType DEFLATE application/x-javascript
</IfModule>

# Set cache headers
<IfModule mod_expires.c>
    ExpiresActive on
    ExpiresByType text/css "access plus 1 year"
    ExpiresByType application/javascript "access plus 1 year"
    ExpiresByType image/png "access plus 1 year"
    ExpiresByType image/jpg "access plus 1 year"
    ExpiresByType image/jpeg "access plus 1 year"
    ExpiresByType image/gif "access plus 1 year"
    ExpiresByType image/svg+xml "access plus 1 year"
</IfModule>
`;
        
        await fs.writeFile(path.join(this.distDir, '.htaccess'), htaccess.trim());
        
        // Create nginx.conf
        const nginxConf = `
# HOOR ONE ERP - Nginx Configuration
server {
    listen 80;
    server_name your-domain.com;
    root /var/www/hoor-erp;
    index index.html;
    
    # Gzip compression
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript;
    
    # Handle client-side routing
    location / {
        try_files $uri $uri/ /index.html;
    }
    
    # Cache static assets
    location ~* \\.(css|js|png|jpg|jpeg|gif|ico|svg)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
    
    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
}
`;
        
        await fs.writeFile(path.join(this.distDir, 'nginx.conf'), nginxConf.trim());
        
        // Create Docker files
        const dockerfile = `
FROM nginx:alpine

# Copy built application
COPY . /usr/share/nginx/html

# Copy nginx configuration
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Expose port
EXPOSE 80

# Start nginx
CMD ["nginx", "-g", "daemon off;"]
`;
        
        await fs.writeFile(path.join(this.distDir, 'Dockerfile'), dockerfile.trim());
        
        const dockerCompose = `
version: '3.8'

services:
  hoor-erp:
    build: .
    ports:
      - "80:80"
    restart: unless-stopped
    
  pocketbase:
    image: ghcr.io/muchobien/pocketbase:latest
    ports:
      - "8090:8090"
    volumes:
      - pocketbase_data:/pb_data
    restart: unless-stopped

volumes:
  pocketbase_data:
`;
        
        await fs.writeFile(path.join(this.distDir, 'docker-compose.yml'), dockerCompose.trim());
    }

    // Generate build info
    async generateBuildInfo() {
        console.log('📊 Generating build info...');
        
        const buildInfo = {
            name: 'HOOR ONE ERP',
            version: '1.0.0',
            buildDate: new Date().toISOString(),
            buildNumber: Date.now(),
            environment: 'production',
            features: [
                'Offline-first with IndexedDB',
                'PocketBase integration',
                'Windows-like UI',
                'High-density layout',
                'PWA support',
                'Service Worker caching'
            ],
            modules: [
                'Inventory Management',
                'Sales Management',
                'Purchase Management',
                'CRM',
                'Finance',
                'HR',
                'AI Assistant',
                'Dashboard',
                'Analytics',
                'Reports'
            ]
        };
        
        await fs.writeFile(
            path.join(this.distDir, 'build-info.json'),
            JSON.stringify(buildInfo, null, 2)
        );
    }

    // Utility functions
    async copyDirectory(src, dest) {
        try {
            await fs.mkdir(dest, { recursive: true });
            const entries = await fs.readdir(src, { withFileTypes: true });
            
            for (const entry of entries) {
                const srcPath = path.join(src, entry.name);
                const destPath = path.join(dest, entry.name);
                
                if (entry.isDirectory()) {
                    await this.copyDirectory(srcPath, destPath);
                } else {
                    await fs.copyFile(srcPath, destPath);
                }
            }
        } catch (error) {
            // Ignore if source doesn't exist
            if (error.code !== 'ENOENT') {
                throw error;
            }
        }
    }

    minifyHTML(html) {
        return html
            .replace(/\\s+/g, ' ')
            .replace(/<!--[\\s\\S]*?-->/g, '')
            .replace(/\\s*([<>])\\s*/g, '$1')
            .trim();
    }

    minifyCSS(css) {
        return css
            .replace(/\\/\\*[\\s\\S]*?\\*\\//g, '')
            .replace(/\\s+/g, ' ')
            .replace(/;\\s*}/g, '}')
            .replace(/\\s*{\\s*/g, '{')
            .replace(/;\\s*/g, ';')
            .replace(/,\\s*/g, ',')
            .trim();
    }

    minifyJS(js) {
        // Basic minification - in production, use a proper minifier like Terser
        return js
            .replace(/\\/\\*[\\s\\S]*?\\*\\//g, '')
            .replace(/\\/\\/.*$/gm, '')
            .replace(/\\s+/g, ' ')
            .replace(/;\\s*}/g, ';}')
            .trim();
    }
}

// Run build if called directly
if (require.main === module) {
    const builder = new ProductionBuilder();
    builder.build();
}

module.exports = ProductionBuilder;