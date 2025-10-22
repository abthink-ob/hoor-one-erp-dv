/**
 * HOOR ONE ERP - Desktop Environment Manager
 * Handles desktop interactions, icon management, and desktop-level features
 */

window.DesktopManager = {
    // Desktop state
    state: {
        icons: new Map(),
        wallpaper: 'default',
        iconSize: 'medium',
        iconSpacing: 20,
        showLabels: true,
        autoArrange: true,
        selectedIcons: new Set(),
        dragMode: false
    },

    // Initialize desktop manager
    init() {
        console.log('Initializing Desktop Manager...');
        this.setupDesktopEvents();
        this.loadDesktopSettings();
        this.loadDesktopLayout();
        this.initializeDesktopIcons();
        this.setupKeyboardShortcuts();
        this.setupContextMenu();
    },
    
    // Load desktop layout
    loadDesktopLayout() {
        const savedLayout = localStorage.getItem('hoor-erp-desktop-layout') || 'compact';
        this.setLayout(savedLayout);
    },

    // Setup desktop event listeners
    setupDesktopEvents() {
        const desktop = document.querySelector('.desktop');
        if (!desktop) return;

        // Desktop click events
        desktop.addEventListener('click', (e) => {
            if (e.target === desktop) {
                this.clearSelection();
            }
        });

        // Desktop right-click for context menu
        desktop.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            this.showDesktopContextMenu(e.clientX, e.clientY);
        });

        // Desktop drag and drop
        desktop.addEventListener('dragover', (e) => {
            e.preventDefault();
            desktop.classList.add('drag-over');
        });

        desktop.addEventListener('dragleave', () => {
            if (!desktop.contains(event.relatedTarget)) {
                desktop.classList.remove('drag-over');
            }
        });

        desktop.addEventListener('drop', (e) => {
            e.preventDefault();
            desktop.classList.remove('drag-over');
            this.handleDesktopDrop(e);
        });

        // Desktop double-click
        desktop.addEventListener('dblclick', (e) => {
            if (e.target === desktop) {
                this.showDesktopProperties();
            }
        });
    },

    // Load desktop settings from storage
    loadDesktopSettings() {
        const settings = JSON.parse(localStorage.getItem('hoor-erp-desktop-settings') || '{}');
        
        this.state.wallpaper = settings.wallpaper || 'default';
        this.state.iconSize = settings.iconSize || 'medium';
        this.state.iconSpacing = settings.iconSpacing || 20;
        this.state.showLabels = settings.showLabels !== false;
        this.state.autoArrange = settings.autoArrange !== false;

        this.applyDesktopSettings();
    },

    // Save desktop settings to storage
    saveDesktopSettings() {
        const settings = {
            wallpaper: this.state.wallpaper,
            iconSize: this.state.iconSize,
            iconSpacing: this.state.iconSpacing,
            showLabels: this.state.showLabels,
            autoArrange: this.state.autoArrange
        };

        localStorage.setItem('hoor-erp-desktop-settings', JSON.stringify(settings));
    },

    // Apply desktop settings
    applyDesktopSettings() {
        const desktop = document.querySelector('.desktop');
        if (!desktop) return;

        // Apply wallpaper
        if (this.state.wallpaper !== 'default') {
            desktop.style.backgroundImage = `url('${this.state.wallpaper}')`;
        }

        // Apply icon size
        desktop.classList.remove('icons-small', 'icons-medium', 'icons-large');
        desktop.classList.add(`icons-${this.state.iconSize}`);

        // Apply icon spacing
        desktop.style.setProperty('--icon-spacing', `${this.state.iconSpacing}px`);

        // Apply label visibility
        desktop.classList.toggle('show-labels', this.state.showLabels);
    },

    // Initialize desktop icons
    initializeDesktopIcons() {
        const desktopIcons = document.querySelectorAll('.desktop-icon, .middle-icon');
        
        desktopIcons.forEach((icon, index) => {
            this.setupIconEvents(icon);
            this.state.icons.set(icon.dataset.app || `icon-${index}`, {
                element: icon,
                position: this.getIconPosition(icon),
                selected: false
            });
        });

        if (this.state.autoArrange) {
            this.arrangeIcons();
        }
    },

    // Setup icon event listeners
    setupIconEvents(icon) {
        // Icon click
        icon.addEventListener('click', (e) => {
            e.stopPropagation();
            
            if (e.ctrlKey || e.metaKey) {
                this.toggleIconSelection(icon);
            } else {
                this.selectIcon(icon);
                // Open app after a short delay to allow for double-click
                setTimeout(() => {
                    if (icon.classList.contains('selected')) {
                        this.openIconApp(icon);
                    }
                }, 200);
            }
        });

        // Icon double-click
        icon.addEventListener('dblclick', (e) => {
            e.stopPropagation();
            this.openIconApp(icon);
        });

        // Icon right-click
        icon.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            e.stopPropagation();
            this.showIconContextMenu(icon, e.clientX, e.clientY);
        });

        // Icon drag start
        icon.addEventListener('dragstart', (e) => {
            this.state.dragMode = true;
            icon.classList.add('dragging');
            e.dataTransfer.setData('text/plain', icon.dataset.app || '');
        });

        // Icon drag end
        icon.addEventListener('dragend', (e) => {
            this.state.dragMode = false;
            icon.classList.remove('dragging');
        });

        // Make icon draggable
        icon.draggable = true;
    },

    // Get icon position
    getIconPosition(icon) {
        const rect = icon.getBoundingClientRect();
        const desktop = document.querySelector('.desktop');
        const desktopRect = desktop.getBoundingClientRect();
        
        return {
            x: rect.left - desktopRect.left,
            y: rect.top - desktopRect.top
        };
    },

    // Set icon position
    setIconPosition(icon, x, y) {
        icon.style.position = 'absolute';
        icon.style.left = `${x}px`;
        icon.style.top = `${y}px`;
        
        const iconId = icon.dataset.app || `icon-${Array.from(this.state.icons.keys()).length}`;
        if (this.state.icons.has(iconId)) {
            this.state.icons.get(iconId).position = { x, y };
        }
    },

    // Select icon
    selectIcon(icon) {
        this.clearSelection();
        icon.classList.add('selected');
        
        const iconId = icon.dataset.app || `icon-${Array.from(this.state.icons.keys()).length}`;
        if (this.state.icons.has(iconId)) {
            this.state.icons.get(iconId).selected = true;
        }
    },

    // Toggle icon selection
    toggleIconSelection(icon) {
        icon.classList.toggle('selected');
        
        const iconId = icon.dataset.app || `icon-${Array.from(this.state.icons.keys()).length}`;
        if (this.state.icons.has(iconId)) {
            const iconData = this.state.icons.get(iconId);
            iconData.selected = !iconData.selected;
            
            if (iconData.selected) {
                this.state.selectedIcons.add(iconId);
            } else {
                this.state.selectedIcons.delete(iconId);
            }
        }
    },

    // Clear selection
    clearSelection() {
        document.querySelectorAll('.desktop-icon.selected, .middle-icon.selected').forEach(icon => {
            icon.classList.remove('selected');
        });
        
        this.state.icons.forEach(iconData => {
            iconData.selected = false;
        });
        
        this.state.selectedIcons.clear();
    },

    // Open icon app
    openIconApp(icon) {
        const app = icon.dataset.app;
        if (app && window.HoorERP) {
            HoorERP.openApp(app);
        }
    },

    // Arrange icons automatically
    arrangeIcons() {
        const desktop = document.querySelector('.desktop');
        const icons = Array.from(document.querySelectorAll('.desktop-icon, .middle-icon'));
        
        if (icons.length === 0) return;

        const desktopRect = desktop.getBoundingClientRect();
        const iconSize = 80; // Approximate icon size
        const spacing = this.state.iconSpacing;
        const iconsPerRow = Math.floor((desktopRect.width - spacing) / (iconSize + spacing));
        
        icons.forEach((icon, index) => {
            const row = Math.floor(index / iconsPerRow);
            const col = index % iconsPerRow;
            
            const x = spacing + col * (iconSize + spacing);
            const y = spacing + row * (iconSize + spacing);
            
            this.setIconPosition(icon, x, y);
        });
    },

    // Show desktop context menu
    showDesktopContextMenu(x, y) {
        const menu = document.createElement('div');
        menu.className = 'context-menu desktop-context-menu';
        menu.style.left = `${x}px`;
        menu.style.top = `${y}px`;
        
        menu.innerHTML = `
            <div class="context-menu-item" onclick="DesktopManager.refreshDesktop()">
                <i class="fas fa-sync-alt"></i> Refresh
            </div>
            <div class="context-menu-item" onclick="DesktopManager.arrangeIcons()">
                <i class="fas fa-th"></i> Arrange Icons
            </div>
            <div class="context-menu-item" onclick="DesktopManager.showDesktopProperties()">
                <i class="fas fa-cog"></i> Desktop Properties
            </div>
            <div class="context-menu-separator"></div>
            <div class="context-menu-item" onclick="DesktopManager.createNewFolder()">
                <i class="fas fa-folder-plus"></i> New Folder
            </div>
            <div class="context-menu-item" onclick="DesktopManager.createNewShortcut()">
                <i class="fas fa-link"></i> New Shortcut
            </div>
        `;
        
        document.body.appendChild(menu);
        
        // Close menu when clicking outside
        setTimeout(() => {
            document.addEventListener('click', function closeMenu() {
                menu.remove();
                document.removeEventListener('click', closeMenu);
            });
        }, 0);
    },

    // Show icon context menu
    showIconContextMenu(icon, x, y) {
        const menu = document.createElement('div');
        menu.className = 'context-menu icon-context-menu';
        menu.style.left = `${x}px`;
        menu.style.top = `${y}px`;
        
        const app = icon.dataset.app;
        
        menu.innerHTML = `
            <div class="context-menu-item" onclick="DesktopManager.openIconApp(this.closest('.icon-context-menu').dataset.icon)">
                <i class="fas fa-play"></i> Open
            </div>
            <div class="context-menu-item" onclick="DesktopManager.renameIcon('${app}')">
                <i class="fas fa-edit"></i> Rename
            </div>
            <div class="context-menu-item" onclick="DesktopManager.createShortcut('${app}')">
                <i class="fas fa-link"></i> Create Shortcut
            </div>
            <div class="context-menu-separator"></div>
            <div class="context-menu-item" onclick="DesktopManager.deleteIcon('${app}')">
                <i class="fas fa-trash"></i> Delete
            </div>
            <div class="context-menu-item" onclick="DesktopManager.showIconProperties('${app}')">
                <i class="fas fa-info-circle"></i> Properties
            </div>
        `;
        
        menu.dataset.icon = icon;
        document.body.appendChild(menu);
        
        // Close menu when clicking outside
        setTimeout(() => {
            document.addEventListener('click', function closeMenu() {
                menu.remove();
                document.removeEventListener('click', closeMenu);
            });
        }, 0);
    },

    // Setup keyboard shortcuts
    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // F5 - Refresh desktop
            if (e.key === 'F5') {
                e.preventDefault();
                this.refreshDesktop();
            }
            
            // Ctrl+A - Select all icons
            if (e.ctrlKey && e.key === 'a') {
                e.preventDefault();
                this.selectAllIcons();
            }
            
            // Delete - Delete selected icons
            if (e.key === 'Delete' && this.state.selectedIcons.size > 0) {
                e.preventDefault();
                this.deleteSelectedIcons();
            }
            
            // Escape - Clear selection
            if (e.key === 'Escape') {
                this.clearSelection();
            }
        });
    },

    // Setup context menu
    setupContextMenu() {
        // Prevent default context menu on desktop
        document.addEventListener('contextmenu', (e) => {
            if (e.target.closest('.desktop')) {
                e.preventDefault();
            }
        });
    },

    // Refresh desktop
    refreshDesktop() {
        this.clearSelection();
        this.initializeDesktopIcons();
        HoorERP.showNotification('Desktop refreshed', 'info');
    },

    // Select all icons
    selectAllIcons() {
        document.querySelectorAll('.desktop-icon, .middle-icon').forEach(icon => {
            icon.classList.add('selected');
            const iconId = icon.dataset.app || `icon-${Array.from(this.state.icons.keys()).length}`;
            this.state.selectedIcons.add(iconId);
        });
    },

    // Delete selected icons
    deleteSelectedIcons() {
        if (confirm(`Delete ${this.state.selectedIcons.size} selected item(s)?`)) {
            this.state.selectedIcons.forEach(iconId => {
                this.deleteIcon(iconId);
            });
            this.clearSelection();
        }
    },

    // Delete icon
    deleteIcon(appId) {
        const icon = document.querySelector(`[data-app="${appId}"]`);
        if (icon) {
            icon.remove();
            this.state.icons.delete(appId);
            HoorERP.showNotification(`Deleted ${appId}`, 'info');
        }
    },

    // Show desktop properties
    showDesktopProperties() {
        const modal = document.createElement('div');
        modal.className = 'modal-overlay';
        modal.innerHTML = `
            <div class="modal">
                <div class="modal-header">
                    <h3>Desktop Properties</h3>
                    <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    <div class="form-group">
                        <label>Icon Size</label>
                        <select class="form-select" onchange="DesktopManager.setIconSize(this.value)">
                            <option value="small" ${this.state.iconSize === 'small' ? 'selected' : ''}>Small</option>
                            <option value="medium" ${this.state.iconSize === 'medium' ? 'selected' : ''}>Medium</option>
                            <option value="large" ${this.state.iconSize === 'large' ? 'selected' : ''}>Large</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Icon Spacing</label>
                        <input type="range" class="form-range" min="10" max="50" value="${this.state.iconSpacing}" 
                               onchange="DesktopManager.setIconSpacing(this.value)">
                        <span class="range-value">${this.state.iconSpacing}px</span>
                    </div>
                    <div class="form-group">
                        <label>
                            <input type="checkbox" ${this.state.showLabels ? 'checked' : ''} 
                                   onchange="DesktopManager.setShowLabels(this.checked)">
                            Show Icon Labels
                        </label>
                    </div>
                    <div class="form-group">
                        <label>
                            <input type="checkbox" ${this.state.autoArrange ? 'checked' : ''} 
                                   onchange="DesktopManager.setAutoArrange(this.checked)">
                            Auto Arrange Icons
                        </label>
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-primary" onclick="this.closest('.modal-overlay').remove()">OK</button>
                    <button class="btn btn-outline" onclick="DesktopManager.resetDesktopSettings()">Reset</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
    },

    // Set icon size
    setIconSize(size) {
        this.state.iconSize = size;
        this.applyDesktopSettings();
        this.saveDesktopSettings();
    },

    // Set icon spacing
    setIconSpacing(spacing) {
        this.state.iconSpacing = parseInt(spacing);
        this.applyDesktopSettings();
        this.saveDesktopSettings();
    },

    // Set show labels
    setShowLabels(show) {
        this.state.showLabels = show;
        this.applyDesktopSettings();
        this.saveDesktopSettings();
    },

    // Set auto arrange
    setAutoArrange(auto) {
        this.state.autoArrange = auto;
        this.saveDesktopSettings();
        if (auto) {
            this.arrangeIcons();
        }
    },

    // Reset desktop settings
    resetDesktopSettings() {
        this.state.wallpaper = 'default';
        this.state.iconSize = 'medium';
        this.state.iconSpacing = 20;
        this.state.showLabels = true;
        this.state.autoArrange = true;
        
        this.applyDesktopSettings();
        this.saveDesktopSettings();
        this.arrangeIcons();
        
        HoorERP.showNotification('Desktop settings reset', 'info');
    },
    
    // Set desktop layout
    setLayout(layoutId, showNotification = false) {
        const desktop = document.querySelector('.desktop');
        if (!desktop) return;
        
        // Remove all layout classes
        desktop.className = desktop.className.split(' ').filter(c => !c.startsWith('layout-')).join(' ');
        
        // Add new layout class
        desktop.classList.add(`layout-${layoutId}`);
        
        // Save layout preference
        this.state.layout = layoutId;
        localStorage.setItem('hoor-erp-desktop-layout', layoutId);
        
        if (showNotification && window.HoorERP) {
            HoorERP.showNotification(`Switched to ${layoutId} layout`, 'success');
        }
    },

    // Create new folder
    createNewFolder() {
        const name = prompt('Enter folder name:');
        if (name) {
            this.addDesktopIcon({
                type: 'folder',
                name: name,
                icon: 'fas fa-folder'
            });
        }
    },

    // Create new shortcut
    createNewShortcut() {
        HoorERP.showNotification('Shortcut creation not implemented yet', 'info');
    },

    // Add desktop icon
    addDesktopIcon(config) {
        const icon = document.createElement('div');
        icon.className = 'desktop-icon';
        icon.dataset.app = config.app || config.name.toLowerCase().replace(/\s+/g, '-');
        icon.innerHTML = `
            <div class="desktop-icon-img" style="background: ${config.background || 'var(--brand-primary)'};">
                <i class="${config.icon}"></i>
            </div>
            <div class="desktop-icon-text">${config.name}</div>
        `;
        
        const desktop = document.querySelector('.desktop .left-icons');
        if (desktop) {
            desktop.appendChild(icon);
            this.setupIconEvents(icon);
        }
    },

    // Handle desktop drop
    handleDesktopDrop(e) {
        const data = e.dataTransfer.getData('text/plain');
        if (data) {
            // Handle dropped items
            HoorERP.showNotification(`Dropped: ${data}`, 'info');
        }
    },

    // Rename icon
    renameIcon(appId) {
        const icon = document.querySelector(`[data-app="${appId}"]`);
        if (icon) {
            const textElement = icon.querySelector('.desktop-icon-text');
            const currentName = textElement.textContent;
            const newName = prompt('Enter new name:', currentName);
            if (newName && newName !== currentName) {
                textElement.textContent = newName;
                HoorERP.showNotification(`Renamed to ${newName}`, 'success');
            }
        }
    },

    // Create shortcut
    createShortcut(appId) {
        HoorERP.showNotification(`Shortcut created for ${appId}`, 'success');
    },

    // Show icon properties
    showIconProperties(appId) {
        const icon = document.querySelector(`[data-app="${appId}"]`);
        if (icon) {
            const modal = document.createElement('div');
            modal.className = 'modal-overlay';
            modal.innerHTML = `
                <div class="modal">
                    <div class="modal-header">
                        <h3>Properties - ${appId}</h3>
                        <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <div class="modal-body">
                        <div class="property-group">
                            <label>Name:</label>
                            <input type="text" class="form-input" value="${appId}" readonly>
                        </div>
                        <div class="property-group">
                            <label>Type:</label>
                            <input type="text" class="form-input" value="Application" readonly>
                        </div>
                        <div class="property-group">
                            <label>Size:</label>
                            <input type="text" class="form-input" value="Unknown" readonly>
                        </div>
                        <div class="property-group">
                            <label>Created:</label>
                            <input type="text" class="form-input" value="${new Date().toLocaleDateString()}" readonly>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button class="btn btn-primary" onclick="this.closest('.modal-overlay').remove()">OK</button>
                    </div>
                </div>
            `;
            
            document.body.appendChild(modal);
        }
    }
};

// Initialize desktop manager when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    if (window.DesktopManager) {
        DesktopManager.init();
    }
});
