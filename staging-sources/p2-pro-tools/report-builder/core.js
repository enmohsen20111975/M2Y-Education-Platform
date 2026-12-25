// Core Application Class
class DashboardBuilder {
    constructor() {
        this.version = '1.0.0';
        this.initialized = false;
        this.components = new Map();
        this.selectedComponents = [];
        this.history = new HistoryManager();
        this.eventBus = new EventBus();

        // Debug Notification System
        this.notifications = [];
        this.notificationId = 0;

        // UI State
        this.currentView = 'dashboard';
        this.currentTheme = 'light';
        this.sidebarExpanded = true;
        this.propertiesPanelVisible = true;
        this.canvasZoom = 1;

        // Configuration
        this.config = window.AppConfig || {};

        // Initialize managers
        this.componentManager = new ComponentManager(this);
        this.dragDropManager = new DragDropManager(this);
        this.dataManager = new DataManager(this);
        this.fileLoader = new FileLoader(this.dataManager);
        this.dataBindingManager = new DataBindingManager(this);
        this.propertiesPanel = new PropertiesPanel(this);
        this.exportManager = new ExportManager(this);
        this.templateManager = null; // Will be initialized after DOM is ready
        this.storageManager = null; // Will be initialized after DOM is ready

        // Project info
        this.projectName = 'Untitled Project';

        // Initialize the application
        this.init();
    }

    async init() {
        try {
            console.log('Initializing Dashboard Builder...');

            // Check application mode
            const appMode = window.APP_MODE || 'dashboard';
            console.log('Application Mode:', appMode);

            // Skip full initialization for query builder mode
            if (appMode === 'query') {
                console.log('Query builder mode - limited initialization');
                this.setupDebugNotifications();
                this.initialized = true;
                return;
            }

            // Check if configuration is loaded
            if (!window.AppConfig) {
                throw new Error('Configuration not loaded');
            }

            // Initialize UI components
            this.initUI();

            // Setup event listeners
            this.setupEventListeners();

            // Initialize component manager and render palette first
            if (this.componentManager) {
                console.log('Component manager initialized');
                this.componentManager.renderComponentPalette();
            }

            // Setup keyboard shortcuts
            this.initKeyboardShortcuts();

            // Re-initialize drag-drop after palette is rendered
            if (this.dragDropManager) {
                console.log('Re-initializing drag-drop after palette render');
                this.dragDropManager.setupComponentPaletteDragDrop();
                this.dragDropManager.setupCanvasInteractions();
            }

            // Initialize template manager
            this.templateManager = new TemplateManager(this);
            console.log('TemplateManager initialized');

            // Initialize storage manager (after all other managers are ready)
            this.storageManager = new StorageManager(this);
            console.log('StorageManager initialized');

            // Mark as initialized
            this.initialized = true;

            // Emit ready event
            this.eventBus.emit('app:ready', { version: this.version });

            console.log('Dashboard Builder initialized successfully');

        } catch (error) {
            console.error('Failed to initialize Dashboard Builder:', error);
            this.showError('Failed to initialize application. Please refresh the page.');
        }
    }

    initUI() {
        // Setup theme
        this.setupTheme();

        // Setup sidebar toggles
        this.setupSidebar();

        // Setup view switcher
        this.setupViewSwitcher();

        // Setup toolbar
        this.setupToolbar();

        // Setup properties panel
        this.setupPropertiesPanel();

        // Setup modals
        this.setupModals();

        // Setup component palette
        this.setupComponentPalette();

        // Setup canvas
        this.setupCanvas();

        // Setup debug notification system
        this.setupDebugNotifications();
    }

    setupEventListeners() {
        // Window events
        window.addEventListener('resize', this.debounce(() => {
            this.handleResize();
        }, 250));

        window.addEventListener('beforeunload', (e) => {
            if (this.hasUnsavedChanges()) {
                e.preventDefault();
                e.returnValue = 'You have unsaved changes. Are you sure you want to leave?';
                return e.returnValue;
            }
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            this.handleKeyboardShortcuts(e);
        });

        // Custom events from other modules
        this.eventBus.on(EventTypes.COMPONENT_ADDED, (data) => {
            this.onComponentAdded(data);
        });

        this.eventBus.on(EventTypes.COMPONENT_SELECTED, (data) => {
            this.onComponentSelected(data);
        });

        this.eventBus.on(EventTypes.THEME_CHANGED, (data) => {
            this.onThemeChanged(data);
        });
    }

    setupTheme() {
        const themeToggle = document.getElementById('theme-toggle');
        const currentTheme = localStorage.getItem(this.config.themes.storageKey) || this.config.themes.default;

        // Apply theme
        this.setTheme(currentTheme);

        // Theme toggle button
        if (themeToggle) {
            themeToggle.addEventListener('click', () => {
                this.toggleTheme();
            });
        }

        // Listen for system theme changes
        if (this.config.themes.autoDetect) {
            window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
                if (!localStorage.getItem(this.config.themes.storageKey)) {
                    this.setTheme(e.matches ? 'dark' : 'light');
                }
            });
        }
    }

    setTheme(theme) {
        if (!this.config.themes.available.includes(theme)) {
            theme = this.config.themes.default;
        }

        document.body.setAttribute('data-theme', theme);
        this.currentTheme = theme;

        // Update theme toggle button
        const themeToggle = document.getElementById('theme-toggle');
        if (themeToggle) {
            const icon = themeToggle.querySelector('i');
            if (icon) {
                icon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
            }
        }

        // Save theme preference
        if (this.config.themes.persist) {
            localStorage.setItem(this.config.themes.storageKey, theme);
        }

        // Emit theme change event
        this.eventBus.emit(EventTypes.THEME_CHANGED, { theme });
    }

    toggleTheme() {
        const themes = this.config.themes.available;
        const currentIndex = themes.indexOf(this.currentTheme);
        const nextIndex = (currentIndex + 1) % themes.length;
        this.setTheme(themes[nextIndex]);
    }

    setupSidebar() {
        const sidebar = document.getElementById('component-palette');
        const propertiesPanel = document.getElementById('properties-panel');

        // Mobile sidebar toggles (if implemented)
        // This would typically involve hamburger menu buttons

        // Expand all sections by default
        document.querySelectorAll('.palette-section').forEach(section => {
            section.classList.add('expanded');
        });

        document.querySelectorAll('.section-header').forEach(header => {
            header.classList.add('expanded');
        });

        // Section toggles in component palette
        document.querySelectorAll('.section-header').forEach(header => {
            header.addEventListener('click', (e) => {
                const section = header.parentElement;
                const componentsGrid = section.querySelector('.components-grid');
                const isExpanded = section.classList.contains('expanded');

                if (isExpanded) {
                    section.classList.remove('expanded');
                    header.classList.remove('expanded');
                    if (componentsGrid) {
                        componentsGrid.style.display = 'none';
                        componentsGrid.style.maxHeight = '0';
                    }
                } else {
                    section.classList.add('expanded');
                    header.classList.add('expanded');
                    if (componentsGrid) {
                        componentsGrid.style.display = 'grid';
                        componentsGrid.style.maxHeight = 'none';
                    }
                }
            });
        });

        // Component search
        const searchInput = document.getElementById('component-search');
        if (searchInput) {
            searchInput.addEventListener('input', this.debounce((e) => {
                this.filterComponents(e.target.value);
            }, 300));
        }
    }

    filterComponents(query) {
        const componentItems = document.querySelectorAll('.component-item');
        const lowercaseQuery = query.toLowerCase();

        componentItems.forEach(item => {
            const text = item.textContent.toLowerCase();
            const isVisible = text.includes(lowercaseQuery);
            item.style.display = isVisible ? 'flex' : 'none';
        });
    }

    setupViewSwitcher() {
        const viewButtons = document.querySelectorAll('.view-btn');

        viewButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                const view = e.target.dataset.view;
                this.switchView(view);
            });
        });
    }

    switchView(view) {
        if (view === this.currentView) return;

        // Update button states
        document.querySelectorAll('.view-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-view="${view}"]`).classList.add('active');

        // Update canvas content (in a real app, this would switch between different canvases)
        this.currentView = view;

        // Clear current canvas if switching views
        if (view === 'report') {
            // In a real implementation, you'd save the dashboard state and load report state
        } else {
            // Load dashboard state
        }

        this.eventBus.emit('view:changed', { view });
    }

    setupToolbar() {
        // Mode switching
        document.querySelectorAll('.mode-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.mode-btn').forEach(b => {
                    b.style.background = '#374151';
                    b.classList.remove('active');
                });
                btn.style.background = '#3b82f6';
                btn.classList.add('active');
                const mode = btn.dataset.mode;
                console.log('Switched to mode:', mode);
                // TODO: Implement mode switching logic
            });
        });

        // Zoom controls
        document.getElementById('zoom-in-btn')?.addEventListener('click', () => {
            this.zoomIn();
        });

        document.getElementById('zoom-out-btn')?.addEventListener('click', () => {
            this.zoomOut();
        });

        document.getElementById('zoom-fit-btn')?.addEventListener('click', () => {
            this.zoomToFit();
        });

        // Legacy zoom controls
        document.getElementById('zoom-in')?.addEventListener('click', () => {
            this.zoomIn();
        });

        document.getElementById('zoom-out')?.addEventListener('click', () => {
            this.zoomOut();
        });

        document.getElementById('zoom-fit')?.addEventListener('click', () => {
            this.zoomToFit();
        });

        // Grid controls
        document.getElementById('grid-toggle')?.addEventListener('click', (e) => {
            this.toggleGrid();
            e.target.classList.toggle('active');
        });

        document.getElementById('snap-toggle')?.addEventListener('click', (e) => {
            this.toggleSnapToGrid();
            e.target.classList.toggle('active');
        });

        // Undo/Redo
        document.getElementById('undo-btn')?.addEventListener('click', () => {
            this.undo();
        });

        document.getElementById('redo-btn')?.addEventListener('click', () => {
            this.redo();
        });

        // Alignment tools
        document.querySelectorAll('[id^="align-"]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const alignType = e.target.id.replace('align-', '');
                this.alignSelectedComponents(alignType);
            });
        });

        // Export button
        document.getElementById('export-btn')?.addEventListener('click', () => {
            if (this.exportManager) {
                this.exportManager.showExportModal();
            }
        });

        // Save button
        document.getElementById('save-btn')?.addEventListener('click', () => {
            this.saveProject();
        });

        // Import button
        document.getElementById('import-btn')?.addEventListener('click', () => {
            this.fileLoader.triggerFileInput((result, error) => {
                if (error) {
                    this.showNotification(`Import failed: ${error.message}`, 'error');
                } else {
                    this.showNotification(`Imported ${result.count} records from file`, 'success');
                }
            });
        });

        // Setup category collapse/expand
        document.querySelectorAll('.section-title').forEach(title => {
            title.addEventListener('click', (e) => {
                const category = e.currentTarget.dataset.category;
                if (category) {
                    const content = document.querySelector(`[data-section="${category}"]`);
                    const icon = e.currentTarget.querySelector('i');
                    if (content && icon) {
                        const isVisible = content.style.display !== 'none';
                        content.style.display = isVisible ? 'none' : 'block';
                        icon.style.transform = isVisible ? 'rotate(-90deg)' : 'rotate(0deg)';
                    }
                }
            });
        });
    }

    setupPropertiesPanel() {
        // Tab switching
        const tabButtons = document.querySelectorAll('.tab-btn');
        tabButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const tab = e.target.dataset.tab;
                this.switchPropertiesTab(tab);
            });
        });
    }

    switchPropertiesTab(tab) {
        // Update button states
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-tab="${tab}"]`).classList.add('active');

        // Update content (this would be implemented in properties.js)
        this.eventBus.emit('properties:tabChanged', { tab });
    }

    setupModals() {
        const modal = document.getElementById('modal-overlay');
        const closeBtn = modal?.querySelector('.modal-close');
        const cancelBtn = modal?.querySelector('.modal-cancel');

        // Close modal events
        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                this.hideModal();
            });
        }

        if (cancelBtn) {
            cancelBtn.addEventListener('click', () => {
                this.hideModal();
            });
        }

        // Close on overlay click
        if (modal) {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.hideModal();
                }
            });
        }

        // Export confirm
        document.getElementById('export-confirm')?.addEventListener('click', () => {
            this.confirmExport();
        });
    }

    setupComponentPalette() {
        // Component items are handled by ComponentManager
        // This method can be used for additional setup if needed
        if (this.componentManager) {
            this.componentManager.renderComponentPalette();
        }
    }

    saveProject() {
        // Get current mode
        const activeMode = document.querySelector('.mode-btn.active')?.dataset.mode || 'dashboard';

        console.log('Saving project in mode:', activeMode);

        if (activeMode === 'query') {
            // Save as SQL for Query Builder mode
            this.saveAsSQL();
        } else {
            // Save as HTML for Dashboard/Report mode
            this.saveAsHTML();
        }
    }

    saveAsHTML() {
        const mode = document.querySelector('.mode-btn.active')?.dataset.mode || 'dashboard';
        const filename = mode === 'report' ? 'report.html' : 'dashboard.html';

        // Generate standalone HTML
        const htmlContent = this.generateStandaloneHTML();

        // Create blob and download
        const blob = new Blob([htmlContent], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        URL.revokeObjectURL(url);

        console.log(`Saved as ${filename}`);
        this.showNotification(`Saved as ${filename}`, 'success');
    }

    saveAsSQL() {
        // Generate SQL based on data sources and filters
        let sqlStatements = [];

        // Header comment
        sqlStatements.push('-- Query Builder Export');
        sqlStatements.push('-- Generated: ' + new Date().toISOString());
        sqlStatements.push('');

        // Get all components with data bindings
        this.components.forEach(component => {
            if (component.dataSource) {
                const dataSource = this.dataManager.getDataSource(component.dataSource);
                if (dataSource && dataSource.query) {
                    sqlStatements.push(`-- Component: ${component.title || component.type}`);
                    sqlStatements.push(dataSource.query);
                    sqlStatements.push('');
                }
            }
        });

        // If no queries found, generate a sample
        if (sqlStatements.length <= 3) {
            sqlStatements.push('-- Sample Queries');
            sqlStatements.push('SELECT * FROM courses;');
            sqlStatements.push('');
            sqlStatements.push('SELECT * FROM lessons WHERE course_id = 1;');
            sqlStatements.push('');
            sqlStatements.push('SELECT category, COUNT(*) as count FROM courses GROUP BY category;');
        }

        const sqlContent = sqlStatements.join('\n');

        // Create blob and download
        const blob = new Blob([sqlContent], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'query.sql';
        a.click();
        URL.revokeObjectURL(url);

        console.log('Saved as query.sql');
        this.showNotification('Saved as query.sql', 'success');
    }

    generateStandaloneHTML() {
        const mode = document.querySelector('.mode-btn.active')?.dataset.mode || 'dashboard';
        const title = mode === 'report' ? 'Report' : 'Dashboard';

        // Get canvas HTML
        const canvas = document.getElementById('canvas');
        const canvasHTML = canvas ? canvas.innerHTML : '';

        // Generate complete HTML document
        return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title}</title>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js"></script>
    <style>
        * {
            box-sizing: border-box;
            margin: 0;
            padding: 0;
        }
        body {
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
            background: #f3f4f6;
            padding: 20px;
        }
        .canvas-container {
            position: relative;
            width: 100%;
            min-height: 600px;
            background: white;
            border-radius: 8px;
            box-shadow: 0 1px 3px rgba(0,0,0,0.1);
        }
        .component-instance {
            position: absolute;
            background: white;
            border: 1px solid #ddd;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
            border-radius: 4px;
            overflow: hidden;
        }
        .component-header {
            padding: 8px 10px;
            background: #f5f5f5;
            border-bottom: 1px solid #e0e0e0;
            font-size: 12px;
            font-weight: 600;
            color: #333;
        }
        .component-content {
            padding: 10px;
            overflow: auto;
        }
        .component-actions {
            display: none !important;
        }
        .resize-handle {
            display: none !important;
        }
        h1, h2, h3, h4, h5, h6 {
            line-height: 1.2;
        }
        p {
            line-height: 1.6;
        }
        .chart-loading {
            display: none !important;
        }
    </style>
</head>
<body>
    <div class="canvas-container">
        ${canvasHTML}
    </div>
    <script>
        // Re-initialize charts after load
        document.addEventListener('DOMContentLoaded', function() {
            document.querySelectorAll('.chart-canvas').forEach(canvas => {
                const parent = canvas.closest('.component-instance');
                if (parent && window.Chart) {
                    const type = parent.dataset.type?.replace('chart-', '') || 'bar';
                    // Create sample data
                    const data = {
                        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                        datasets: [{
                            label: 'Data',
                            data: [12, 19, 3, 5, 2, 3],
                            backgroundColor: [
                                'rgba(59, 130, 246, 0.8)',
                                'rgba(16, 185, 129, 0.8)',
                                'rgba(245, 158, 11, 0.8)',
                                'rgba(239, 68, 68, 0.8)',
                                'rgba(139, 92, 246, 0.8)',
                                'rgba(236, 72, 153, 0.8)'
                            ],
                            borderColor: 'rgba(59, 130, 246, 1)',
                            borderWidth: 2
                        }]
                    };
                    new Chart(canvas, {
                        type: type,
                        data: data,
                        options: {
                            responsive: true,
                            maintainAspectRatio: false,
                            plugins: {
                                legend: { display: true }
                            }
                        }
                    });
                }
            });
        });
    </script>
</body>
</html>`;
    }

    showNotification(message, type = 'info') {
        this.addDebugNotification(message, type);
    }

    setupDebugNotifications() {
        const debugWindow = document.getElementById('debug-notifications');
        const toggleBtn = document.getElementById('toggle-notifications');
        const clearBtn = document.getElementById('clear-notifications');
        const content = document.getElementById('notification-content');

        let isMinimized = false;

        // Show debug window
        if (debugWindow) {
            debugWindow.style.display = 'flex';
        }

        // Toggle minimize/maximize
        if (toggleBtn) {
            toggleBtn.addEventListener('click', () => {
                isMinimized = !isMinimized;
                if (content) {
                    content.style.display = isMinimized ? 'none' : 'block';
                }
                const icon = toggleBtn.querySelector('i');
                if (icon) {
                    icon.className = isMinimized ? 'fas fa-plus' : 'fas fa-minus';
                }
            });
        }

        // Clear notifications
        if (clearBtn) {
            clearBtn.addEventListener('click', () => {
                this.notifications = [];
                if (content) {
                    content.innerHTML = '';
                }
                this.updateNotificationCounter();
            });
        }

        // Initial message
        this.addDebugNotification('Debug console initialized', 'success');
    }

    addDebugNotification(message, type = 'info') {
        const id = ++this.notificationId;
        const timestamp = new Date().toLocaleTimeString();

        this.notifications.push({ id, message, type, timestamp });

        // Keep only last 50 notifications
        if (this.notifications.length > 50) {
            this.notifications.shift();
        }

        // Add to DOM
        const content = document.getElementById('notification-content');
        if (content) {
            const typeColors = {
                success: '#10b981',
                error: '#ef4444',
                warning: '#f59e0b',
                info: '#3b82f6'
            };

            const typeIcons = {
                success: 'fa-check-circle',
                error: 'fa-times-circle',
                warning: 'fa-exclamation-triangle',
                info: 'fa-info-circle'
            };

            const notificationEl = document.createElement('div');
            notificationEl.style.cssText = `
                background: #374151;
                border-left: 3px solid ${typeColors[type] || typeColors.info};
                border-radius: 4px;
                padding: 10px;
                margin-bottom: 8px;
                animation: slideIn 0.3s ease;
            `;

            notificationEl.innerHTML = `
                <div style="display: flex; align-items: start; gap: 8px;">
                    <i class="fas ${typeIcons[type] || typeIcons.info}" style="color: ${typeColors[type] || typeColors.info}; margin-top: 2px;"></i>
                    <div style="flex: 1;">
                        <div style="color: #fff; font-size: 12px; line-height: 1.4;">${message}</div>
                        <div style="color: #9ca3af; font-size: 10px; margin-top: 4px;">${timestamp}</div>
                    </div>
                </div>
            `;

            content.appendChild(notificationEl);
            content.scrollTop = content.scrollHeight;
        }

        this.updateNotificationCounter();

        // Also log to console
        console.log(`[${type.toUpperCase()}] ${message}`);
    }

    updateNotificationCounter() {
        const counter = document.getElementById('notification-counter');
        if (counter) {
            counter.textContent = this.notifications.length;
        }
    }

    setupCanvas() {
        const canvas = document.getElementById('canvas');

        if (canvas) {
            // Handle canvas clicks for deselection
            canvas.addEventListener('click', (e) => {
                if (e.target === canvas) {
                    this.clearSelection();
                }
            });

            // Handle canvas context menu
            canvas.addEventListener('contextmenu', (e) => {
                e.preventDefault();
                // Show context menu for canvas operations
            });

            // Setup canvas resizing (if needed)
            this.setupCanvasResize();
        }
    }

    setupCanvasResize() {
        // Implementation for canvas resize functionality
        // This would typically involve drag handles on canvas corners
    }

    initDragDrop() {
        // Ensure drag-drop functionality is properly set up
        if (this.dragDropManager) {
            console.log('DragDropManager initialized');
        }
    }

    initKeyboardShortcuts() {
        if (!this.config.ui.shortcuts.enabled) return;

        // Global keyboard shortcuts
        this.shortcuts = {
            'Ctrl+S': () => this.saveProject(),
            'Ctrl+Z': () => this.undo(),
            'Ctrl+Y': () => this.redo(),
            'Ctrl+A': () => this.selectAll(),
            'Delete': () => this.deleteSelected(),
            'Escape': () => this.clearSelection(),
            'Ctrl+D': () => this.duplicateSelected(),
            'F11': (e) => {
                e.preventDefault();
                this.toggleFullscreen();
            }
        };
    }

    handleKeyboardShortcuts(e) {
        const key = this.getShortcutKey(e);

        if (this.shortcuts[key]) {
            e.preventDefault();
            this.shortcuts[key](e);
        }

        // Handle component-specific shortcuts
        if (this.selectedComponents.length > 0) {
            this.handleComponentShortcuts(e);
        }
    }

    getShortcutKey(e) {
        const parts = [];

        if (e.ctrlKey || e.metaKey) parts.push('Ctrl');
        if (e.altKey) parts.push('Alt');
        if (e.shiftKey) parts.push('Shift');

        parts.push(e.key.toUpperCase());

        return parts.join('+');
    }

    handleComponentShortcuts(e) {
        // Arrow keys for moving components
        const arrowKeys = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];

        if (arrowKeys.includes(e.key)) {
            e.preventDefault();
            const delta = e.shiftKey ? 10 : 1;

            switch (e.key) {
                case 'ArrowUp':
                    this.moveSelectedComponents(0, -delta);
                    break;
                case 'ArrowDown':
                    this.moveSelectedComponents(0, delta);
                    break;
                case 'ArrowLeft':
                    this.moveSelectedComponents(-delta, 0);
                    break;
                case 'ArrowRight':
                    this.moveSelectedComponents(delta, 0);
                    break;
            }
        }
    }

    // Component Management
    addComponent(type, position, props = {}) {
        const template = ConfigUtils.getComponentTemplate(type);
        if (!template) {
            console.error(`Unknown component type: ${type}`);
            return null;
        }

        const defaultSize = ConfigUtils.getDefaultSize(type);
        const validatedSize = ConfigUtils.validateSize(type, props.width || defaultSize.width, props.height || defaultSize.height);

        const component = {
            id: this.generateId(),
            type,
            x: position.x || 100,
            y: position.y || 100,
            width: validatedSize.width,
            height: validatedSize.height,
            ...template.defaultProps,
            ...props,
            selected: false,
            zIndex: this.getNextZIndex()
        };

        this.components.set(component.id, component);
        this.history.addAction({
            type: 'add',
            component: { ...component }
        });

        this.eventBus.emit(EventTypes.COMPONENT_ADDED, { component });
        this.markAsDirty();

        return component;
    }

    removeComponent(id) {
        const component = this.components.get(id);
        if (!component) return false;

        this.components.delete(id);

        // Remove from selection if selected
        this.selectedComponents = this.selectedComponents.filter(cid => cid !== id);

        this.history.addAction({
            type: 'remove',
            component: { ...component }
        });

        this.eventBus.emit(EventTypes.COMPONENT_REMOVED, { componentId: id });
        this.markAsDirty();

        return true;
    }

    selectComponent(id, addToSelection = false) {
        if (!addToSelection) {
            this.clearSelection();
        }

        const component = this.components.get(id);
        if (!component) return;

        component.selected = true;
        if (!this.selectedComponents.includes(id)) {
            this.selectedComponents.push(id);
        }

        // Update properties panel directly
        if (this.propertiesPanel) {
            this.propertiesPanel.showComponentProperties(id);
        }

        this.eventBus.emit(EventTypes.COMPONENT_SELECTED, { componentId: id, selected: true });

        // Update selection visually without full re-render
        const canvas = document.getElementById('canvas');
        if (canvas) {
            const element = canvas.querySelector(`[data-id="${id}"]`);
            if (element) {
                element.classList.add('selected');
                // Add resize handles dynamically
                if (!element.querySelector('.resize-handle') && this.componentManager) {
                    const handlesHTML = this.componentManager.getResizeHandlesHTML();
                    element.insertAdjacentHTML('beforeend', handlesHTML);
                }
            }
        }
    }

    clearSelection() {
        const canvas = document.getElementById('canvas');

        this.selectedComponents.forEach(id => {
            const component = this.components.get(id);
            if (component) {
                component.selected = false;
                this.eventBus.emit(EventTypes.COMPONENT_SELECTED, { componentId: id, selected: false });

                // Remove visual selection without re-rendering
                if (canvas) {
                    const element = canvas.querySelector(`[data-id="${id}"]`);
                    if (element) {
                        element.classList.remove('selected');
                        // Remove resize handles
                        element.querySelectorAll('.resize-handle').forEach(handle => handle.remove());
                    }
                }
            }
        });

        this.selectedComponents = [];
        this.updatePropertiesPanel(null);
    }

    updatePropertiesPanel(component) {
        const propertiesContainer = document.getElementById('component-props');
        const noSelection = document.querySelector('.no-selection');

        if (!component) {
            if (propertiesContainer) propertiesContainer.classList.remove('active');
            if (noSelection) noSelection.style.display = 'flex';
        } else {
            if (noSelection) noSelection.style.display = 'none';
            if (propertiesContainer) {
                propertiesContainer.classList.add('active');
                // Properties panel content would be handled by properties.js
            }
        }
    }

    // Canvas Operations
    zoomIn() {
        const newZoom = Math.min(this.canvasZoom + 0.1, this.config.ui.canvas.zoom.max);
        this.setZoom(newZoom);
    }

    zoomOut() {
        const newZoom = Math.max(this.canvasZoom - 0.1, this.config.ui.canvas.zoom.min);
        this.setZoom(newZoom);
    }

    zoomToFit() {
        // Calculate zoom to fit all components
        const canvasRect = document.getElementById('canvas').getBoundingClientRect();
        const components = Array.from(this.components.values());

        if (components.length === 0) {
            this.setZoom(1);
            return;
        }

        const bounds = this.getComponentsBounds(components);
        const zoomX = (canvasRect.width - 40) / bounds.width;
        const zoomY = (canvasRect.height - 40) / bounds.height;
        const newZoom = Math.min(zoomX, zoomY, 1);

        this.setZoom(newZoom);
        this.centerOnComponents(bounds);
    }

    setZoom(zoom) {
        this.canvasZoom = zoom;
        document.getElementById('canvas').style.transform = `scale(${zoom})`;
        document.getElementById('zoom-level').textContent = `${Math.round(zoom * 100)}%`;

        this.eventBus.emit('canvas:zoomChanged', { zoom });
    }

    toggleGrid() {
        const canvas = document.getElementById('canvas');
        const isVisible = canvas.classList.contains('show-grid');

        canvas.classList.toggle('show-grid', !isVisible);
        this.config.grid.visible = !isVisible;
    }

    toggleSnapToGrid() {
        this.config.canvas.snapToGrid = !this.config.canvas.snapToGrid;
    }

    // History Management
    undo() {
        const action = this.history.undo();
        if (action) {
            this.applyHistoryAction(action, true);
            this.eventBus.emit(EventTypes.HISTORY_UNDO, { action });
        }
    }

    redo() {
        const action = this.history.redo();
        if (action) {
            this.applyHistoryAction(action, false);
            this.eventBus.emit(EventTypes.HISTORY_REDO, { action });
        }
    }

    applyHistoryAction(action, isUndo) {
        switch (action.type) {
            case 'add':
                if (isUndo) {
                    this.components.delete(action.component.id);
                } else {
                    this.components.set(action.component.id, action.component);
                }
                break;

            case 'remove':
                if (isUndo) {
                    this.components.set(action.component.id, action.component);
                } else {
                    this.components.delete(action.component.id);
                }
                break;

            case 'update':
                // Apply property changes
                const component = this.components.get(action.componentId);
                if (component) {
                    if (isUndo) {
                        Object.assign(component, action.oldProps);
                    } else {
                        Object.assign(component, action.newProps);
                    }
                }
                break;
        }

        this.renderComponents();
    }

    // Export/Save Operations
    showExportModal() {
        const modal = document.getElementById('modal-overlay');
        const exportModal = document.getElementById('export-modal');

        if (modal && exportModal) {
            modal.classList.add('show');
            exportModal.style.display = 'block';
        }
    }

    hideModal() {
        const modal = document.getElementById('modal-overlay');
        const exportModal = document.getElementById('export-modal');

        if (modal && exportModal) {
            modal.classList.remove('show');
            exportModal.style.display = 'none';
        }
    }

    confirmExport() {
        const selectedFormat = document.querySelector('input[name="export-format"]:checked')?.value;
        if (selectedFormat) {
            this.exportDashboard(selectedFormat);
            this.hideModal();
        }
    }

    async exportDashboard(format) {
        if (this.exportManager) {
            await this.exportManager.exportDashboard(format);
        } else {
            // Fallback implementation
            try {
                console.log(`Exporting dashboard as ${format}`);
                this.eventBus.emit(EventTypes.CANVAS_EXPORTED, { format });
            } catch (error) {
                console.error('Export failed:', error);
                this.showError('Export failed. Please try again.');
            }
        }
    }

    saveProject() {
        if (this.exportManager) {
            this.exportManager.saveProject();
        } else {
            // Fallback implementation
            const project = this.getProjectData();
            const dataStr = JSON.stringify(project, null, 2);
            const dataBlob = new Blob([dataStr], { type: 'application/json' });

            const link = document.createElement('a');
            link.href = URL.createObjectURL(dataBlob);
            link.download = `dashboard-${Date.now()}.json`;
            link.click();

            this.markAsSaved();
            this.eventBus.emit(EventTypes.CANVAS_SAVED, { project });
        }
    }

    getProjectData() {
        return {
            version: this.version,
            timestamp: new Date().toISOString(),
            theme: this.currentTheme,
            view: this.currentView,
            components: Array.from(this.components.values()),
            canvas: {
                width: this.config.canvas.width,
                height: this.config.canvas.height,
                zoom: this.canvasZoom,
                gridVisible: this.config.grid.visible,
                snapToGrid: this.config.canvas.snapToGrid
            },
            metadata: {
                title: 'Untitled Dashboard',
                description: '',
                author: 'Dashboard Builder'
            }
        };
    }

    async loadSavedState() {
        // Load from localStorage or server
        const saved = localStorage.getItem(`${this.config.storage.prefix}project`);
        if (saved) {
            try {
                const project = JSON.parse(saved);
                await this.loadProject(project);
            } catch (error) {
                console.warn('Failed to load saved project:', error);
            }
        }
    }

    async loadProject(project) {
        if (project.theme) {
            this.setTheme(project.theme);
        }

        if (project.components) {
            this.components.clear();
            project.components.forEach(comp => {
                comp.selected = false;
                this.components.set(comp.id, comp);
            });
        }

        if (project.canvas) {
            this.canvasZoom = project.canvas.zoom || 1;
            this.setZoom(this.canvasZoom);
        }

        this.eventBus.emit(EventTypes.CANVAS_LOADED, { project });
    }

    startAutoSave() {
        if (!this.config.storage.autoSave) return;

        setInterval(() => {
            if (this.hasUnsavedChanges()) {
                this.autoSave();
            }
        }, this.config.storage.autoSaveInterval);
    }

    autoSave() {
        const project = this.getProjectData();
        localStorage.setItem(`${this.config.storage.prefix}project`, JSON.stringify(project));
        this.markAsSaved();
    }

    hasUnsavedChanges() {
        // This would check against the last saved state
        return document.getElementById('save-status').classList.contains('unsaved');
    }

    markAsDirty() {
        const status = document.getElementById('save-status');
        const statusText = document.getElementById('save-status-text');

        if (status) status.classList.add('unsaved');
        if (statusText) statusText.textContent = 'Unsaved changes';
    }

    markAsSaved() {
        const status = document.getElementById('save-status');
        const statusText = document.getElementById('save-status-text');

        if (status) status.classList.remove('unsaved');
        if (statusText) statusText.textContent = 'All changes saved';
    }

    // Utility Methods
    generateId() {
        return 'comp_' + Math.random().toString(36).substr(2, 9);
    }

    getNextZIndex() {
        let maxZ = 1;
        this.components.forEach(comp => {
            if (comp.zIndex > maxZ) maxZ = comp.zIndex;
        });
        return maxZ + 1;
    }

    getComponentsBounds(components) {
        if (components.length === 0) {
            return { x: 0, y: 0, width: 0, height: 0 };
        }

        let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;

        components.forEach(comp => {
            minX = Math.min(minX, comp.x);
            minY = Math.min(minY, comp.y);
            maxX = Math.max(maxX, comp.x + comp.width);
            maxY = Math.max(maxY, comp.y + comp.height);
        });

        return {
            x: minX,
            y: minY,
            width: maxX - minX,
            height: maxY - minY
        };
    }

    centerOnComponents(bounds) {
        const canvas = document.getElementById('canvas');
        const canvasRect = canvas.getBoundingClientRect();

        // Calculate offset to center the components
        const centerX = bounds.x + bounds.width / 2;
        const centerY = bounds.y + bounds.height / 2;

        const canvasCenterX = canvasRect.width / 2 / this.canvasZoom;
        const canvasCenterY = canvasRect.height / 2 / this.canvasZoom;

        const offsetX = canvasCenterX - centerX;
        const offsetY = canvasCenterY - centerY;

        // Apply the offset (this would require panning implementation)
        console.log('Centering on components with offset:', { offsetX, offsetY });
    }

    moveSelectedComponents(deltaX, deltaY) {
        this.selectedComponents.forEach(id => {
            const component = this.components.get(id);
            if (component) {
                component.x += deltaX;
                component.y += deltaY;
                this.eventBus.emit(EventTypes.COMPONENT_MOVED, { componentId: id, x: component.x, y: component.y });
            }
        });

        this.renderComponents();
        this.markAsDirty();
    }

    alignSelectedComponents(alignType) {
        if (this.selectedComponents.length < 2) return;

        const selected = this.selectedComponents.map(id => this.components.get(id)).filter(Boolean);
        const bounds = this.getComponentsBounds(selected);

        selected.forEach(comp => {
            switch (alignType) {
                case 'left':
                    comp.x = bounds.x;
                    break;
                case 'right':
                    comp.x = bounds.x + bounds.width - comp.width;
                    break;
                case 'center':
                    comp.x = bounds.x + (bounds.width - comp.width) / 2;
                    break;
                case 'top':
                    comp.y = bounds.y;
                    break;
                case 'bottom':
                    comp.y = bounds.y + bounds.height - comp.height;
                    break;
                case 'middle':
                    comp.y = bounds.y + (bounds.height - comp.height) / 2;
                    break;
            }
        });

        this.renderComponents();
        this.markAsDirty();
    }

    selectAll() {
        this.components.forEach((comp, id) => {
            if (!comp.selected) {
                comp.selected = true;
                this.selectedComponents.push(id);
            }
        });

        this.renderComponents();
    }

    deleteSelected() {
        if (this.selectedComponents.length === 0) return;

        this.selectedComponents.forEach(id => {
            this.removeComponent(id);
        });

        this.selectedComponents = [];
    }

    duplicateSelected() {
        if (this.selectedComponents.length === 0) return;

        const newComponents = [];

        this.selectedComponents.forEach(id => {
            const original = this.components.get(id);
            if (original) {
                const duplicate = {
                    ...original,
                    id: this.generateId(),
                    x: original.x + 20,
                    y: original.y + 20,
                    selected: false
                };

                this.components.set(duplicate.id, duplicate);
                newComponents.push(duplicate);
                this.selectedComponents.push(duplicate.id);
            }
        });

        this.renderComponents();
        this.markAsDirty();

        newComponents.forEach(comp => {
            this.eventBus.emit(EventTypes.COMPONENT_ADDED, { component: comp });
        });
    }

    toggleFullscreen() {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen();
        } else {
            document.exitFullscreen();
        }
    }

    renderComponents() {
        if (this.componentManager) {
            this.componentManager.renderAllComponents();
        }
    }

    createComponentElement(component) {
        // Delegate to ComponentManager
        if (this.componentManager) {
            return this.componentManager.createComponentElement(component);
        }

        // Fallback implementation
        const element = document.createElement('div');
        element.className = `component-instance ${component.type} ${component.selected ? 'selected' : ''}`;
        element.dataset.id = component.id;
        element.dataset.type = component.type;

        element.style.left = component.x + 'px';
        element.style.top = component.y + 'px';
        element.style.width = component.width + 'px';
        element.style.height = component.height + 'px';
        element.style.zIndex = component.zIndex;

        return element;
    }

    getComponentHTML(component) {
        // Delegate to ComponentManager
        if (this.componentManager) {
            return this.componentManager.getComponentHTML(component);
        }

        return '';
    }

    getComponentContentHTML(component) {
        // Delegate to ComponentManager
        if (this.componentManager) {
            return this.componentManager.getComponentContentHTML(component);
        }

        return `<div style="padding: 20px; text-align: center; color: var(--text-muted);">${component.title}</div>`;
    }

    formatValue(value, format) {
        if (this.componentManager) {
            return this.componentManager.formatValue(value, format);
        }

        // Fallback formatting
        switch (format) {
            case 'currency':
                return new Intl.NumberFormat('en-US', {
                    style: 'currency',
                    currency: 'USD'
                }).format(value);

            case 'percentage':
                return `${value}%`;

            case 'number':
                return new Intl.NumberFormat('en-US').format(value);

            default:
                return value;
        }
    }

    addResizeHandles(element) {
        const handles = this.config.components?.resizeHandles || ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'];

        handles.forEach(handle => {
            const handleElement = document.createElement('div');
            handleElement.className = `resize-handle ${handle}`;
            handleElement.dataset.handle = handle;
            element.appendChild(handleElement);
        });
    }

    handleResize(e) {
        // Handle window resize
        if (this.initialized) {
            // Recalculate canvas dimensions if needed
            // Update responsive layouts
        }
    }

    onComponentAdded(data) {
        this.renderComponents();
    }

    onComponentSelected(data) {
        this.renderComponents();
    }

    onThemeChanged(data) {
        // Theme change handlers
        console.log('Theme changed to:', data.theme);
    }

    showError(message) {
        // Enhanced error display with better styling
        const errorDiv = document.createElement('div');
        errorDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #ef4444;
            color: white;
            padding: 16px 24px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            z-index: 10000;
            font-family: inherit;
            font-size: 14px;
            font-weight: 500;
            max-width: 400px;
        `;
        errorDiv.textContent = message;

        document.body.appendChild(errorDiv);

        // Auto-remove after 5 seconds
        setTimeout(() => {
            if (document.body.contains(errorDiv)) {
                document.body.removeChild(errorDiv);
            }
        }, 5000);

        // Remove on click
        errorDiv.addEventListener('click', () => {
            if (document.body.contains(errorDiv)) {
                document.body.removeChild(errorDiv);
            }
        });
    }

    // Debounce utility for performance
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
}

// HistoryManager is defined in utils.js

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.dashboardBuilder = new DashboardBuilder();
});