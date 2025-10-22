/**
 * HOOR ONE ERP - Window Manager
 * Handles window creation, management, and interactions
 */

window.WindowManager = {
    windows: new Map(),
    activeWindow: null,
    zIndex: 100,
    
    // Create a new window
    createWindow(config) {
        const windowId = config.id || `window-${Date.now()}`;
        
        const windowElement = document.createElement('div');
        windowElement.className = 'window window-enter';
        windowElement.id = windowId;
        windowElement.style.zIndex = ++this.zIndex;
        
        // Set initial position
        const position = this.calculateWindowPosition();
        windowElement.style.left = position.x + 'px';
        windowElement.style.top = position.y + 'px';
        windowElement.style.width = (config.width || 800) + 'px';
        windowElement.style.height = (config.height || 600) + 'px';
        
        // Create window structure
        windowElement.innerHTML = `
            <div class="window-header">
                <div class="window-title">
                    <i class="${config.icon || 'fas fa-window-maximize'}"></i>
                    <span>${config.title || 'Untitled'}</span>
                </div>
                <div class="window-controls">
                    ${config.minimizable !== false ? '<div class="window-control minimize-btn" onclick="WindowManager.minimizeWindow(\'' + windowId + '\')"><i class="fas fa-minus"></i></div>' : ''}
                    ${config.maximizable !== false ? '<div class="window-control maximize-btn" onclick="WindowManager.toggleMaximize(\'' + windowId + '\')"><i class="fas fa-expand"></i></div>' : ''}
                    <div class="window-control fullscreen-btn" onclick="WindowManager.toggleFullscreen('${windowId}')"><i class="fas fa-expand-arrows-alt"></i></div>
                    <div class="window-control close-btn" onclick="WindowManager.closeWindow('${windowId}')"><i class="fas fa-times"></i></div>
                </div>
            </div>
            <div class="window-content">
                ${config.content || '<p>Loading...</p>'}
            </div>
        `;
        
        // Add to container
        const container = document.getElementById('windowContainer') || document.body;
        container.appendChild(windowElement);
        
        // Make window draggable
        this.makeDraggable(windowElement);
        
        // Make window resizable if enabled
        if (config.resizable !== false) {
            this.makeResizable(windowElement);
        }
        
        // Add window to registry
        const window = {
            id: windowId,
            element: windowElement,
            config: config,
            state: {
                minimized: false,
                maximized: false,
                fullscreen: false,
                position: position,
                size: { width: config.width || 800, height: config.height || 600 }
            }
        };
        
        this.windows.set(windowId, window);
        this.setActiveWindow(windowId);
        this.updateTaskbar();
        
        // Focus the window
        windowElement.addEventListener('mousedown', () => {
            this.focusWindow(windowId);
        });
        
        return window;
    },
    
    // Calculate position for new window
    calculateWindowPosition() {
        const offset = this.windows.size * 30;
        return {
            x: 100 + offset,
            y: 100 + offset
        };
    },
    
    // Make window draggable
    makeDraggable(windowElement) {
        const header = windowElement.querySelector('.window-header');
        let isDragging = false;
        const dragOffset = { x: 0, y: 0 };
        
        header.addEventListener('mousedown', (e) => {
            if (e.target.closest('.window-control')) return;
            
            isDragging = true;
            const rect = windowElement.getBoundingClientRect();
            dragOffset.x = e.clientX - rect.left;
            dragOffset.y = e.clientY - rect.top;
            
            document.addEventListener('mousemove', handleDrag);
            document.addEventListener('mouseup', stopDrag);
            
            e.preventDefault();
        });
        
        function handleDrag(e) {
            if (!isDragging) return;
            
            const x = e.clientX - dragOffset.x;
            const y = e.clientY - dragOffset.y;
            
            // Keep window within bounds
            const maxX = window.innerWidth - windowElement.offsetWidth;
            const maxY = window.innerHeight - windowElement.offsetHeight - 36; // Account for taskbar
            
            windowElement.style.left = Math.max(0, Math.min(x, maxX)) + 'px';
            windowElement.style.top = Math.max(0, Math.min(y, maxY)) + 'px';
        }
        
        function stopDrag() {
            isDragging = false;
            document.removeEventListener('mousemove', handleDrag);
            document.removeEventListener('mouseup', stopDrag);
        }
    },
    
    // Make window resizable
    makeResizable(windowElement) {
        const handles = ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'];
        
        handles.forEach(handle => {
            const resizeHandle = document.createElement('div');
            resizeHandle.className = `window-resize-handle ${handle}`;
            windowElement.appendChild(resizeHandle);
            
            resizeHandle.addEventListener('mousedown', (e) => {
                e.preventDefault();
                this.startResize(windowElement, handle, e);
            });
        });
    },
    
    // Start window resize
    startResize(windowElement, handle, e) {
        const startX = e.clientX;
        const startY = e.clientY;
        const startWidth = parseInt(window.getComputedStyle(windowElement).width, 10);
        const startHeight = parseInt(window.getComputedStyle(windowElement).height, 10);
        const startLeft = parseInt(window.getComputedStyle(windowElement).left, 10);
        const startTop = parseInt(window.getComputedStyle(windowElement).top, 10);
        
        function handleResize(e) {
            const dx = e.clientX - startX;
            const dy = e.clientY - startY;
            
            let newWidth = startWidth;
            let newHeight = startHeight;
            let newLeft = startLeft;
            let newTop = startTop;
            
            if (handle.includes('e')) newWidth = startWidth + dx;
            if (handle.includes('w')) {
                newWidth = startWidth - dx;
                newLeft = startLeft + dx;
            }
            if (handle.includes('s')) newHeight = startHeight + dy;
            if (handle.includes('n')) {
                newHeight = startHeight - dy;
                newTop = startTop + dy;
            }
            
            // Apply minimum size constraints
            newWidth = Math.max(350, newWidth);
            newHeight = Math.max(250, newHeight);
            
            windowElement.style.width = newWidth + 'px';
            windowElement.style.height = newHeight + 'px';
            windowElement.style.left = newLeft + 'px';
            windowElement.style.top = newTop + 'px';
        }
        
        function stopResize() {
            document.removeEventListener('mousemove', handleResize);
            document.removeEventListener('mouseup', stopResize);
        }
        
        document.addEventListener('mousemove', handleResize);
        document.addEventListener('mouseup', stopResize);
    },
    
    // Focus window
    focusWindow(windowId) {
        const window = this.windows.get(windowId);
        if (!window) return;
        
        // Update z-index
        window.element.style.zIndex = ++this.zIndex;
        
        // Update active window
        if (this.activeWindow) {
            this.activeWindow.element.classList.remove('active');
        }
        
        window.element.classList.add('active');
        this.activeWindow = window;
        
        this.updateTaskbar();
    },
    
    // Minimize window
    minimizeWindow(windowId) {
        const window = this.windows.get(windowId);
        if (!window) return;
        
        window.element.classList.add('minimized');
        window.state.minimized = true;
        
        this.updateTaskbar();
    },
    
    // Restore window
    restoreWindow(windowId) {
        const window = this.windows.get(windowId);
        if (!window) return;
        
        window.element.classList.remove('minimized', 'maximized');
        window.state.minimized = false;
        window.state.maximized = false;
        
        this.focusWindow(windowId);
        this.updateTaskbar();
    },
    
    // Toggle maximize
    toggleMaximize(windowId) {
        const window = this.windows.get(windowId);
        if (!window) return;
        
        if (window.state.maximized) {
            this.restoreWindow(windowId);
        } else {
            window.element.classList.add('maximized');
            window.state.maximized = true;
            this.updateTaskbar();
        }
    },
    
    // Toggle fullscreen
    toggleFullscreen(windowId) {
        const window = this.windows.get(windowId);
        if (!window) return;
        
        if (window.state.fullscreen) {
            window.element.classList.remove('fullscreen');
            window.state.fullscreen = false;
        } else {
            window.element.classList.add('fullscreen');
            window.state.fullscreen = true;
        }
        
        this.updateTaskbar();
    },
    
    // Close window
    closeWindow(windowId) {
        const window = this.windows.get(windowId);
        if (!window) return;
        
        // Add exit animation
        window.element.classList.add('window-exit');
        
        setTimeout(() => {
            window.element.remove();
            this.windows.delete(windowId);
            
            if (this.activeWindow && this.activeWindow.id === windowId) {
                this.activeWindow = null;
            }
            
            this.updateTaskbar();
        }, 200);
    },
    
    // Update taskbar
    updateTaskbar() {
        const taskbarWindows = document.getElementById('taskbarWindows');
        if (!taskbarWindows) return;
        
        taskbarWindows.innerHTML = '';
        
        this.windows.forEach((window) => {
            const button = document.createElement('div');
            button.className = 'taskbar-window';
            
            if (window.state.minimized) {
                button.classList.add('minimized');
            }
            
            if (this.activeWindow && this.activeWindow.id === window.id) {
                button.classList.add('active');
            }
            
            button.innerHTML = `<i class="${window.config.icon || 'fas fa-window-maximize'}"></i>`;
            button.title = window.config.title || 'Untitled';
            
            button.addEventListener('click', () => {
                if (window.state.minimized) {
                    this.restoreWindow(window.id);
                } else if (this.activeWindow && this.activeWindow.id === window.id) {
                    this.minimizeWindow(window.id);
                } else {
                    this.focusWindow(window.id);
                }
            });
            
            taskbarWindows.appendChild(button);
        });
    },
    
    // Set active window
    setActiveWindow(windowId) {
        this.focusWindow(windowId);
    },
    
    // Get window by ID
    getWindow(windowId) {
        return this.windows.get(windowId);
    },
    
    // Get all windows
    getAllWindows() {
        return Array.from(this.windows.values());
    },
    
    // Close all windows
    closeAllWindows() {
        this.windows.forEach((window) => {
            this.closeWindow(window.id);
        });
    }
};