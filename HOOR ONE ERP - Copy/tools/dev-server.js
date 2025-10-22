#!/usr/bin/env node

/**
 * HOOR ONE ERP - Development Server
 * Serves the application with live reload and development features
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const chokidar = require('chokidar');

class DevServer {
    constructor(options = {}) {
        this.port = options.port || 3000;
        this.host = options.host || '0.0.0.0';
        this.srcDir = path.join(__dirname, '..', 'src');
        this.publicDir = path.join(__dirname, '..', 'public');
        this.clients = new Set();
        
        this.mimeTypes = {
            '.html': 'text/html',
            '.css': 'text/css',
            '.js': 'application/javascript',
            '.json': 'application/json',
            '.png': 'image/png',
            '.jpg': 'image/jpeg',
            '.jpeg': 'image/jpeg',
            '.gif': 'image/gif',
            '.svg': 'image/svg+xml',
            '.ico': 'image/x-icon',
            '.woff': 'font/woff',
            '.woff2': 'font/woff2',
            '.ttf': 'font/ttf',
            '.eot': 'application/vnd.ms-fontobject'
        };
    }

    start() {
        this.server = http.createServer((req, res) => {
            this.handleRequest(req, res);
        });

        this.server.listen(this.port, this.host, () => {
            console.log(`🚀 Development server running at:`);
            console.log(`   Local:   http://${this.host}:${this.port}`);
            console.log(`   Network: http://${this.host}:${this.port}`);
            console.log('');
            console.log('📁 Serving files from:');
            console.log(`   Source: ${this.srcDir}`);
            console.log(`   Public: ${this.publicDir}`);
            console.log('');
            console.log('Press Ctrl+C to stop the server');
        });

        this.setupLiveReload();
        this.setupFileWatcher();
        this.setupGracefulShutdown();
    }

    handleRequest(req, res) {
        let filePath = req.url === '/' ? '/index.html' : req.url;
        
        // Remove query parameters
        filePath = filePath.split('?')[0];
        
        // Security: prevent directory traversal
        if (filePath.includes('..')) {
            this.sendError(res, 403, 'Forbidden');
            return;
        }

        // Try to serve from src directory first, then public
        let fullPath = path.join(this.srcDir, filePath);
        
        if (!fs.existsSync(fullPath)) {
            fullPath = path.join(this.publicDir, filePath);
        }

        // If still not found, try with .html extension
        if (!fs.existsSync(fullPath) && !path.extname(filePath)) {
            fullPath = path.join(this.srcDir, filePath + '.html');
        }

        if (!fs.existsSync(fullPath)) {
            this.sendError(res, 404, 'Not Found');
            return;
        }

        const stat = fs.statSync(fullPath);
        
        if (stat.isDirectory()) {
            const indexPath = path.join(fullPath, 'index.html');
            if (fs.existsSync(indexPath)) {
                fullPath = indexPath;
            } else {
                this.sendDirectoryListing(res, fullPath, filePath);
                return;
            }
        }

        this.serveFile(res, fullPath);
    }

    serveFile(res, filePath) {
        const ext = path.extname(filePath);
        const mimeType = this.mimeTypes[ext] || 'application/octet-stream';
        
        try {
            let content = fs.readFileSync(filePath);
            
            // Inject live reload script into HTML files
            if (ext === '.html') {
                const liveReloadScript = `
                    <script>
                        (function() {
                            const ws = new WebSocket('ws://localhost:${this.port + 1}');
                            ws.onmessage = function(event) {
                                if (event.data === 'reload') {
                                    window.location.reload();
                                }
                            };
                            ws.onclose = function() {
                                console.log('Live reload disconnected');
                            };
                        })();
                    </script>
                `;
                content = content.toString().replace('</body>', liveReloadScript + '</body>');
            }
            
            res.writeHead(200, {
                'Content-Type': mimeType,
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
                'Access-Control-Allow-Headers': 'Content-Type, Authorization',
                'Cache-Control': 'no-cache, no-store, must-revalidate',
                'Pragma': 'no-cache',
                'Expires': '0'
            });
            
            res.end(content);
            
        } catch (error) {
            console.error(`Error serving file ${filePath}:`, error);
            this.sendError(res, 500, 'Internal Server Error');
        }
    }

    sendError(res, statusCode, message) {
        res.writeHead(statusCode, { 'Content-Type': 'text/html' });
        res.end(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>Error ${statusCode}</title>
                <style>
                    body { font-family: Arial, sans-serif; margin: 50px; }
                    h1 { color: #e74c3c; }
                    .error-code { font-size: 72px; font-weight: bold; color: #bdc3c7; }
                </style>
            </head>
            <body>
                <div class="error-code">${statusCode}</div>
                <h1>${message}</h1>
                <p>HOOR ONE ERP Development Server</p>
            </body>
            </html>
        `);
    }

    sendDirectoryListing(res, dirPath, urlPath) {
        try {
            const files = fs.readdirSync(dirPath);
            const fileList = files.map(file => {
                const filePath = path.join(dirPath, file);
                const stat = fs.statSync(filePath);
                const isDir = stat.isDirectory();
                const href = path.join(urlPath, file).replace(/\\/g, '/');
                
                return `
                    <tr>
                        <td><a href="${href}">${isDir ? '📁' : '📄'} ${file}</a></td>
                        <td>${isDir ? '-' : this.formatFileSize(stat.size)}</td>
                        <td>${stat.mtime.toLocaleString()}</td>
                    </tr>
                `;
            }).join('');

            res.writeHead(200, { 'Content-Type': 'text/html' });
            res.end(`
                <!DOCTYPE html>
                <html>
                <head>
                    <title>Directory: ${urlPath}</title>
                    <style>
                        body { font-family: Arial, sans-serif; margin: 20px; }
                        table { border-collapse: collapse; width: 100%; }
                        th, td { text-align: left; padding: 8px; border-bottom: 1px solid #ddd; }
                        th { background-color: #f2f2f2; }
                        a { text-decoration: none; color: #3498db; }
                        a:hover { text-decoration: underline; }
                    </style>
                </head>
                <body>
                    <h1>Directory: ${urlPath}</h1>
                    <table>
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Size</th>
                                <th>Modified</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${urlPath !== '/' ? '<tr><td><a href="../">📁 ..</a></td><td>-</td><td>-</td></tr>' : ''}
                            ${fileList}
                        </tbody>
                    </table>
                    <hr>
                    <p><em>HOOR ONE ERP Development Server</em></p>
                </body>
                </html>
            `);
        } catch (error) {
            this.sendError(res, 500, 'Error reading directory');
        }
    }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
    }

    setupLiveReload() {
        const WebSocket = require('ws');
        this.wss = new WebSocket.Server({ port: this.port + 1 });
        
        this.wss.on('connection', (ws) => {
            this.clients.add(ws);
            
            ws.on('close', () => {
                this.clients.delete(ws);
            });
        });
    }

    setupFileWatcher() {
        const watcher = chokidar.watch([this.srcDir, this.publicDir], {
            ignored: /node_modules|\.git/,
            persistent: true
        });

        watcher.on('change', (filePath) => {
            console.log(`📝 File changed: ${path.relative(process.cwd(), filePath)}`);
            this.broadcastReload();
        });

        watcher.on('add', (filePath) => {
            console.log(`➕ File added: ${path.relative(process.cwd(), filePath)}`);
            this.broadcastReload();
        });

        watcher.on('unlink', (filePath) => {
            console.log(`➖ File removed: ${path.relative(process.cwd(), filePath)}`);
            this.broadcastReload();
        });
    }

    broadcastReload() {
        this.clients.forEach(client => {
            if (client.readyState === 1) { // WebSocket.OPEN
                client.send('reload');
            }
        });
    }

    setupGracefulShutdown() {
        process.on('SIGINT', () => {
            console.log('\n🛑 Shutting down development server...');
            
            if (this.wss) {
                this.wss.close();
            }
            
            if (this.server) {
                this.server.close(() => {
                    console.log('✅ Server stopped');
                    process.exit(0);
                });
            } else {
                process.exit(0);
            }
        });
    }
}

// Start the server
const server = new DevServer({
    port: process.env.PORT || 12000,
    host: process.env.HOST || '0.0.0.0'
});

server.start();