#!/usr/bin/env node

/**
 * HOOR ONE ERP - Build System
 * Builds the application for production deployment
 */

const fs = require('fs');
const path = require('path');

class BuildSystem {
    constructor() {
        this.srcDir = path.join(__dirname, '..', 'src');
        this.publicDir = path.join(__dirname, '..', 'public');
        this.distDir = path.join(__dirname, '..', 'dist');
        this.startTime = Date.now();
        this.processedFiles = {
            html: 0,
            css: 0,
            js: 0,
            assets: 0,
            total: 0
        };
    }

    async build() {
        console.log('🔨 Starting build process...\n');

        try {
            await this.cleanDist();
            await this.copyPublicFiles();
            await this.processHtmlFiles();
            await this.processCssFiles();
            await this.processJsFiles();
            await this.copyAssets();
            await this.generateBuildInfo();

            const buildTime = Date.now() - this.startTime;
            console.log(`\n✅ Build completed successfully in ${buildTime}ms`);
            console.log(`📦 Output directory: ${this.distDir}`);

        } catch (error) {
            console.error('❌ Build failed:', error);
            process.exit(1);
        }
    }

    async cleanDist() {
        console.log('🧹 Cleaning dist directory...');
        if (fs.existsSync(this.distDir)) {
            fs.rmSync(this.distDir, { recursive: true, force: true });
        }
        fs.mkdirSync(this.distDir, { recursive: true });
    }

    async copyPublicFiles() {
        console.log('📁 Copying public files...');
        if (fs.existsSync(this.publicDir)) {
            this.copyDirectory(this.publicDir, this.distDir);
        }
    }

    async processHtmlFiles() {
        console.log('📄 Processing HTML files...');
        const htmlFiles = this.findFiles(this.srcDir, '.html');
        
        for (const file of htmlFiles) {
            const relativePath = path.relative(this.srcDir, file);
            const outputPath = path.join(this.distDir, relativePath);
            
            // Ensure output directory exists
            fs.mkdirSync(path.dirname(outputPath), { recursive: true });
            
            let content = fs.readFileSync(file, 'utf8');
            
            // Process HTML content (minify, optimize, etc.)
            content = this.processHtmlContent(content);
            
            fs.writeFileSync(outputPath, content);
            console.log(`  ✓ ${relativePath}`);
            this.processedFiles.html++;
        }
    }

    async processCssFiles() {
        console.log('🎨 Processing CSS files...');
        const cssFiles = this.findFiles(this.srcDir, '.css');
        
        for (const file of cssFiles) {
            const relativePath = path.relative(this.srcDir, file);
            const outputPath = path.join(this.distDir, relativePath);
            
            // Ensure output directory exists
            fs.mkdirSync(path.dirname(outputPath), { recursive: true });
            
            let content = fs.readFileSync(file, 'utf8');
            
            // Process CSS content (autoprefixer, minify, etc.)
            content = this.processCssContent(content);
            
            fs.writeFileSync(outputPath, content);
            console.log(`  ✓ ${relativePath}`);
            this.processedFiles.css++;
        }
    }

    async processJsFiles() {
        console.log('⚡ Processing JavaScript files...');
        const jsFiles = this.findFiles(this.srcDir, '.js');
        
        for (const file of jsFiles) {
            const relativePath = path.relative(this.srcDir, file);
            const outputPath = path.join(this.distDir, relativePath);
            
            // Ensure output directory exists
            fs.mkdirSync(path.dirname(outputPath), { recursive: true });
            
            let content = fs.readFileSync(file, 'utf8');
            
            // Process JS content (minify, transpile, etc.)
            content = this.processJsContent(content);
            
            fs.writeFileSync(outputPath, content);
            console.log(`  ✓ ${relativePath}`);
            this.processedFiles.js++;
        }
    }

    async copyAssets() {
        console.log('🖼️  Copying assets...');
        const assetExtensions = ['.png', '.jpg', '.jpeg', '.gif', '.svg', '.ico', '.woff', '.woff2', '.ttf', '.eot', '.json'];
        
        for (const ext of assetExtensions) {
            const files = this.findFiles(this.srcDir, ext);
            for (const file of files) {
                const relativePath = path.relative(this.srcDir, file);
                const outputPath = path.join(this.distDir, relativePath);
                
                // Ensure output directory exists
                fs.mkdirSync(path.dirname(outputPath), { recursive: true });
                
                fs.copyFileSync(file, outputPath);
                console.log(`  ✓ ${relativePath}`);
                this.processedFiles.assets++;
            }
        }
    }

    async generateBuildInfo() {
        console.log('📊 Generating build info...');
        
        this.processedFiles.total = this.processedFiles.html + 
                                   this.processedFiles.css + 
                                   this.processedFiles.js + 
                                   this.processedFiles.assets;

        const buildInfo = {
            timestamp: new Date().toISOString(),
            version: this.getVersion(),
            buildTime: Date.now() - this.startTime,
            files: this.processedFiles
        };

        fs.writeFileSync(
            path.join(this.distDir, 'build-info.json'),
            JSON.stringify(buildInfo, null, 2)
        );
    }

    processHtmlContent(content) {
        // Remove comments
        content = content.replace(/<!--[\s\S]*?-->/g, '');
        
        // Minify (basic)
        content = content
            .replace(/\s+/g, ' ')
            .replace(/>\s+</g, '><')
            .trim();
        
        return content;
    }

    processCssContent(content) {
        // Remove comments
        content = content.replace(/\/\*[\s\S]*?\*\//g, '');
        
        // Basic minification
        content = content
            .replace(/\s+/g, ' ')
            .replace(/;\s*}/g, '}')
            .replace(/{\s*/g, '{')
            .replace(/;\s*/g, ';')
            .trim();
        
        return content;
    }

    processJsContent(content) {
        // Remove single-line comments (basic)
        content = content.replace(/\/\/.*$/gm, '');
        
        // Remove multi-line comments
        content = content.replace(/\/\*[\s\S]*?\*\//g, '');
        
        // Basic whitespace cleanup
        content = content
            .replace(/\s+/g, ' ')
            .replace(/;\s*}/g, ';}')
            .replace(/{\s*/g, '{')
            .trim();
        
        return content;
    }

    findFiles(dir, extension) {
        const files = [];
        
        const scan = (currentDir) => {
            const items = fs.readdirSync(currentDir);
            
            for (const item of items) {
                const fullPath = path.join(currentDir, item);
                const stat = fs.statSync(fullPath);
                
                if (stat.isDirectory()) {
                    // Skip node_modules and hidden directories
                    if (!item.startsWith('.') && item !== 'node_modules') {
                        scan(fullPath);
                    }
                } else if (stat.isFile() && fullPath.endsWith(extension)) {
                    files.push(fullPath);
                }
            }
        };
        
        if (fs.existsSync(dir)) {
            scan(dir);
        }
        
        return files;
    }

    copyDirectory(src, dest) {
        if (!fs.existsSync(src)) return;
        
        fs.mkdirSync(dest, { recursive: true });
        
        const items = fs.readdirSync(src);
        
        for (const item of items) {
            const srcPath = path.join(src, item);
            const destPath = path.join(dest, item);
            const stat = fs.statSync(srcPath);
            
            if (stat.isDirectory()) {
                this.copyDirectory(srcPath, destPath);
            } else {
                fs.copyFileSync(srcPath, destPath);
            }
        }
    }

    getVersion() {
        try {
            const packageJson = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'package.json'), 'utf8'));
            return packageJson.version || '1.0.0';
        } catch (error) {
            return '1.0.0';
        }
    }
}

// Run the build
const builder = new BuildSystem();
builder.build();