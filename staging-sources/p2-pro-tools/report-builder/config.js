// Application Configuration
window.AppConfig = {
    // Canvas Settings
    canvas: {
        width: 1200,
        height: 800,
        gridSize: 8,
        snapToGrid: true,
        showGrid: true,
        minWidth: 200,
        minHeight: 150,
        maxWidth: 2000,
        maxHeight: 2000
    },

    // Component Settings
    components: {
        defaultSize: {
            width: 300,
            height: 200
        },
        resizeHandles: ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'],
        minSize: {
            chart: { width: 250, height: 200 },
            table: { width: 300, height: 250 },
            text: { width: 200, height: 100 },
            image: { width: 200, height: 150 },
            kpi: { width: 200, height: 120 }
        },
        maxSize: {
            width: 800,
            height: 600
        }
    },

    // Drag & Drop Settings
    dragDrop: {
        threshold: 5, // pixels before starting drag
        proxyOffset: { x: 0, y: 0 },
        snapTolerance: 10, // pixels for snapping
        collisionTolerance: 5, // pixels for collision detection
        animations: {
            duration: 200,
            easing: 'ease-out'
        }
    },

    // Grid Settings
    grid: {
        size: 8,
        color: 'rgba(37, 99, 235, 0.1)',
        boldColor: 'rgba(37, 99, 235, 0.2)',
        lineWidth: 1,
        boldLineWidth: 2,
        visible: true,
        snap: true
    },

    // Theme Settings
    themes: {
        default: 'light',
        available: ['light', 'dark', 'corporate', 'minimal'],
        autoDetect: true,
        persist: true,
        storageKey: 'dashboard-builder-theme'
    },

    // Export Settings
    export: {
        formats: {
            pdf: {
                quality: 1.0,
                backgroundColor: '#ffffff',
                orientation: 'landscape',
                units: 'px'
            },
            png: {
                quality: 1.0,
                backgroundColor: '#ffffff',
                format: 'image/png'
            },
            html: {
                includeStyles: true,
                includeScripts: false,
                externalAssets: false
            },
            json: {
                pretty: true,
                includeMetadata: true
            }
        },
        options: {
            includeGrid: false,
            includeSelection: false,
            transparentBackground: false,
            scale: 1
        }
    },

    // Data Sources
    dataSources: {
        types: ['json', 'csv', 'api', 'websocket'],
        maxSize: 10 * 1024 * 1024, // 10MB
        allowedFormats: ['.json', '.csv', '.xml'],
        refreshInterval: 30000 // 30 seconds
    },

    // Performance Settings
    performance: {
        debounceDelay: 250,
        throttleDelay: 16,
        maxComponents: 100,
        historyLimit: 50,
        cacheSize: 50,
        lazyLoad: true,
        virtualScrolling: {
            threshold: 50,
            itemHeight: 100
        }
    },

    // Storage Settings
    storage: {
        prefix: 'dashboard-builder-',
        autoSave: true,
        autoSaveInterval: 30000, // 30 seconds
        maxHistory: 10,
        compression: true,
        encryption: false
    },

    // UI Settings
    ui: {
        sidebar: {
            defaultWidth: 280,
            minWidth: 200,
            maxWidth: 400,
            collapsible: true,
            autoCollapse: false
        },
        properties: {
            defaultTab: 'design',
            showAdvancedByDefault: false
        },
        canvas: {
            zoom: {
                min: 0.1,
                max: 3,
                step: 0.1,
                default: 1
            },
            panning: true,
            selectionBox: true,
            multiSelect: true
        },
        shortcuts: {
            enabled: true,
            allowCustom: true
        }
    },

    // Collaboration Settings
    collaboration: {
        enabled: false,
        realTimeSync: true,
        conflictResolution: 'last-write-wins',
        heartbeatInterval: 5000,
        presenceTimeout: 30000
    },

    // API Settings
    api: {
        baseUrl: '/api',
        timeout: 30000,
        retries: 3,
        backoff: 'exponential',
        headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        }
    },

    // Component Library
    componentLibrary: {
        categories: {
            'data-viz': {
                label: 'Data Visualization',
                icon: 'fas fa-chart-bar',
                components: [
                    'chart-bar', 'chart-line', 'chart-pie', 'chart-donut',
                    'chart-area', 'chart-radar', 'chart-scatter', 'chart-gauge'
                ]
            },
            'tables': {
                label: 'Tables & Data',
                icon: 'fas fa-table',
                components: [
                    'table-basic', 'table-advanced', 'kpi-card',
                    'progress-bar', 'data-grid'
                ]
            },
            'ui-elements': {
                label: 'UI Elements',
                icon: 'fas fa-cube',
                components: [
                    'text-heading', 'text-paragraph', 'text-rich',
                    'image-widget', 'video-widget', 'button-primary'
                ]
            },
            'layout': {
                label: 'Layout',
                icon: 'fas fa-layout',
                components: [
                    'container', 'panel', 'tabs', 'accordion', 'modal'
                ]
            },
            'widgets': {
                label: 'Widgets',
                icon: 'fas fa-cube',
                components: [
                    'calendar', 'clock', 'weather', 'social-feed'
                ]
            }
        }
    },

    // Animation Settings
    animations: {
        enabled: true,
        reducedMotion: false,
        durations: {
            fast: 150,
            normal: 250,
            slow: 350,
            slower: 500
        },
        easings: {
            linear: 'linear',
            ease: 'ease',
            easeIn: 'ease-in',
            easeOut: 'ease-out',
            easeInOut: 'ease-in-out',
            bounce: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)'
        }
    },

    // Error Handling
    errorHandling: {
        enabled: true,
        logLevel: 'warn', // 'error', 'warn', 'info', 'debug'
        maxErrors: 100,
        showUserFriendlyMessages: true,
        reportToServer: false
    },

    // Accessibility
    accessibility: {
        enabled: true,
        announceChanges: true,
        keyboardNavigation: true,
        highContrast: false,
        reducedMotion: false,
        focusManagement: true,
        ariaLabels: true
    },

    // Development Settings
    development: {
        debug: false,
        devTools: false,
        hotReload: false,
        mockData: true,
        logPerformance: false
    }
};

// Component Templates - organized by category
window.AppConfig.componentTemplates = {
    charts: {
        'chart-bar': {
            type: 'chart',
            category: 'charts',
            title: 'Bar Chart',
            icon: 'fas fa-chart-bar',
            defaultProps: {
                width: 400,
                height: 300,
                title: 'Bar Chart',
                data: {
                    labels: ['Q1', 'Q2', 'Q3', 'Q4'],
                    datasets: [{
                        label: 'Sales',
                        data: [65, 59, 80, 81],
                        backgroundColor: [
                            'rgba(37, 99, 235, 0.8)',
                            'rgba(16, 185, 129, 0.8)',
                            'rgba(245, 158, 11, 0.8)',
                            'rgba(239, 68, 68, 0.8)'
                        ]
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            display: true
                        }
                    }
                }
            }
        },
        'chart-line': {
            type: 'chart',
            category: 'charts',
            title: 'Line Chart',
            icon: 'fas fa-chart-line',
            defaultProps: {
                width: 400,
                height: 300,
                title: 'Line Chart',
                data: {
                    labels: ['January', 'February', 'March', 'April', 'May', 'June'],
                    datasets: [{
                        label: 'Visitors',
                        data: [65, 59, 80, 81, 56, 55],
                        borderColor: 'rgba(37, 99, 235, 1)',
                        backgroundColor: 'rgba(37, 99, 235, 0.1)',
                        tension: 0.4
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false
                }
            }
        },
        'chart-pie': {
            type: 'chart',
            category: 'charts',
            title: 'Pie Chart',
            icon: 'fas fa-chart-pie',
            defaultProps: {
                width: 350,
                height: 350,
                title: 'Pie Chart',
                data: {
                    labels: ['Desktop', 'Mobile', 'Tablet'],
                    datasets: [{
                        data: [55, 35, 10],
                        backgroundColor: [
                            'rgba(37, 99, 235, 0.8)',
                            'rgba(16, 185, 129, 0.8)',
                            'rgba(245, 158, 11, 0.8)'
                        ]
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false
                }
            }
        },
        'chart-doughnut': {
            type: 'chart',
            category: 'charts',
            title: 'Doughnut Chart',
            icon: 'fas fa-chart-pie',
            defaultProps: {
                width: 350,
                height: 350,
                title: 'Doughnut Chart',
                data: {
                    labels: ['Red', 'Blue', 'Yellow'],
                    datasets: [{
                        data: [300, 50, 100],
                        backgroundColor: [
                            'rgba(239, 68, 68, 0.8)',
                            'rgba(59, 130, 246, 0.8)',
                            'rgba(245, 158, 11, 0.8)'
                        ]
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false
                }
            }
        },
        'chart-area': {
            type: 'chart',
            category: 'charts',
            title: 'Area Chart',
            icon: 'fas fa-chart-area',
            defaultProps: {
                width: 400,
                height: 300,
                title: 'Area Chart',
                data: {
                    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                    datasets: [{
                        label: 'Sales',
                        data: [65, 59, 80, 81, 56, 55],
                        borderColor: 'rgba(59, 130, 246, 1)',
                        backgroundColor: 'rgba(59, 130, 246, 0.3)',
                        fill: true,
                        tension: 0.4
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false
                }
            }
        },
        'chart-scatter': {
            type: 'chart',
            category: 'charts',
            title: 'Scatter Chart',
            icon: 'fas fa-chart-scatter',
            defaultProps: {
                width: 400,
                height: 300,
                title: 'Scatter Chart',
                data: {
                    datasets: [{
                        label: 'Data Points',
                        data: [
                            {x: 10, y: 20}, {x: 15, y: 25}, {x: 20, y: 30},
                            {x: 25, y: 22}, {x: 30, y: 35}
                        ],
                        backgroundColor: 'rgba(59, 130, 246, 0.8)'
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false
                }
            }
        },
        'chart-radar': {
            type: 'chart',
            category: 'charts',
            title: 'Radar Chart',
            icon: 'fas fa-chart-radar',
            defaultProps: {
                width: 350,
                height: 350,
                title: 'Radar Chart',
                data: {
                    labels: ['Speed', 'Reliability', 'Comfort', 'Safety', 'Efficiency'],
                    datasets: [{
                        label: 'Model A',
                        data: [65, 75, 70, 80, 60],
                        borderColor: 'rgba(59, 130, 246, 1)',
                        backgroundColor: 'rgba(59, 130, 246, 0.3)'
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false
                }
            }
        },
        'chart-polar': {
            type: 'chart',
            category: 'charts',
            title: 'Polar Area Chart',
            icon: 'fas fa-chart-pie',
            defaultProps: {
                width: 350,
                height: 350,
                title: 'Polar Area Chart',
                data: {
                    labels: ['Red', 'Green', 'Yellow', 'Grey', 'Blue'],
                    datasets: [{
                        data: [11, 16, 7, 3, 14],
                        backgroundColor: [
                            'rgba(239, 68, 68, 0.6)',
                            'rgba(16, 185, 129, 0.6)',
                            'rgba(245, 158, 11, 0.6)',
                            'rgba(156, 163, 175, 0.6)',
                            'rgba(59, 130, 246, 0.6)'
                        ]
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false
                }
            }
        }
    },
    data: {
        'table-basic': {
            type: 'table',
            category: 'data',
            title: 'Basic Table',
            icon: 'fas fa-table',
            defaultProps: {
                width: 500,
                height: 300,
                title: 'Data Table',
                headers: ['Name', 'Age', 'City', 'Country'],
                rows: [
                    ['John Doe', '28', 'New York', 'USA'],
                    ['Jane Smith', '34', 'London', 'UK'],
                    ['Bob Johnson', '45', 'Toronto', 'Canada'],
                    ['Alice Brown', '29', 'Sydney', 'Australia']
                ],
                options: {
                    sortable: true,
                }
            }
        },
        'kpi-card': {
            type: 'widget',
            category: 'data',
            title: 'KPI Card',
            icon: 'fas fa-tachometer-alt',
            defaultProps: {
                width: 250,
                height: 150,
                title: 'Revenue',
                value: 125000,
                change: 12.5,
                changeType: 'positive',
                format: 'currency',
                prefix: '$',
                suffix: ''
            }
        },
        'data-table': {
            type: 'widget',
            category: 'data',
            title: 'Data Table',
            icon: 'fas fa-table',
            defaultProps: {
                width: 600,
                height: 400,
                columns: ['Column 1', 'Column 2', 'Column 3'],
                rows: [
                    ['Data 1', 'Data 2', 'Data 3'],
                    ['Data 4', 'Data 5', 'Data 6']
                ],
                striped: true,
                bordered: true,
                hover: true
            }
        },
        'pivot-table': {
            type: 'widget',
            category: 'data',
            title: 'Pivot Table',
            icon: 'fas fa-th',
            defaultProps: {
                width: 700,
                height: 500,
                rowFields: [],
                columnFields: [],
                valueField: '',
                aggregation: 'sum',
                showTotals: true,
                showGrandTotal: true
            }
        },
        'slicer': {
            type: 'widget',
            category: 'data',
            title: 'Slicer',
            icon: 'fas fa-sliders-h',
            defaultProps: {
                width: 200,
                height: 250,
                slicerField: '',
                slicerType: 'list',
                multiSelect: true,
                showSearch: true,
                selectedValues: []
            }
        }
    },
    text: {
        'text-heading': {
            type: 'text',
            category: 'text',
            title: 'Heading',
            icon: 'fas fa-heading',
            defaultProps: {
                width: 300,
                height: 80,
                level: 2,
                text: 'Heading Text',
                align: 'left',
                fontWeight: 600
            }
        },
        'text-paragraph': {
            type: 'text',
            category: 'text',
            title: 'Paragraph',
            icon: 'fas fa-paragraph',
            defaultProps: {
                width: 400,
                height: 120,
                text: 'This is a sample paragraph text. You can edit this content to describe your data, insights, or any other information.',
                align: 'left',
                color: '#475569',
                lineHeight: 1.6
            }
        }
    },
    media: {
        'image-widget': {
            type: 'media',
            category: 'media',
            title: 'Image',
            icon: 'fas fa-image',
            defaultProps: {
                width: 300,
                height: 200,
                shadow: false
            }
        }
    },
    widgets: {
        'gauge': {
            type: 'widget',
            category: 'widgets',
            title: 'Gauge',
            icon: 'fas fa-gauge',
            defaultProps: {
                width: 250,
                height: 200,
                value: 75,
                min: 0,
                max: 100,
                unit: '%',
                color: '#3b82f6'
            }
        },
        'progress-bar': {
            type: 'widget',
            category: 'widgets',
            title: 'Progress Bar',
            icon: 'fas fa-tasks',
            defaultProps: {
                width: 300,
                height: 60,
                value: 75,
                max: 100,
                color: '#3b82f6',
                animated: true
            }
        },
        'stat-card': {
            type: 'widget',
            category: 'widgets',
            title: 'Stat Card',
            icon: 'fas fa-chart-simple',
            defaultProps: {
                width: 250,
                height: 150,
                title: 'Total Sales',
                value: 12345,
                icon: 'fas fa-dollar-sign',
                color: '#3b82f6',
                trend: '+12.5%'
            }
        },
        'calendar': {
            type: 'widget',
            category: 'widgets',
            title: 'Calendar',
            icon: 'fas fa-calendar',
            defaultProps: {
                width: 300,
                height: 300,
                theme: 'light'
            }
        },
        'clock': {
            type: 'widget',
            category: 'widgets',
            title: 'Clock',
            icon: 'fas fa-clock',
            defaultProps: {
                width: 200,
                height: 200,
                showSeconds: true,
                timezone: 'local'
            }
        }
    },
    interactive: {
        'button': {
            type: 'interactive',
            category: 'interactive',
            title: 'Button',
            icon: 'fas fa-square',
            defaultProps: {
                width: 150,
                height: 50,
                text: 'Click Me',
                color: '#3b82f6',
                textColor: '#ffffff'
            }
        },
        'filter-panel': {
            type: 'interactive',
            category: 'interactive',
            title: 'Filter Panel',
            icon: 'fas fa-filter',
            defaultProps: {
                width: 300,
                height: 200,
                title: 'Filters'
            }
        },
        'date-picker': {
            type: 'interactive',
            category: 'interactive',
            title: 'Date Picker',
            icon: 'fas fa-calendar-days',
            defaultProps: {
                width: 250,
                height: 50,
                placeholder: 'Select date'
            }
        },
        'dropdown': {
            type: 'interactive',
            category: 'interactive',
            title: 'Dropdown',
            icon: 'fas fa-caret-down',
            defaultProps: {
                width: 200,
                height: 50,
                options: ['Option 1', 'Option 2', 'Option 3']
            }
        }
    },
    layout: {
        'container': {
            type: 'layout',
            category: 'layout',
            title: 'Container',
            icon: 'fas fa-square',
            defaultProps: {
                width: 400,
                height: 300,
                backgroundColor: '#f3f4f6',
                borderRadius: 8,
                padding: 15,
                layout: 'none',
                gap: 10,
                justifyContent: 'flex-start',
                alignItems: 'flex-start'
            }
        },
        'spacer': {
            type: 'layout',
            category: 'layout',
            title: 'Spacer',
            icon: 'fas fa-arrows-up-down',
            defaultProps: {
                width: 100,
                height: 50,
                spacerType: 'empty',
                showLabel: false,
                spacerLabel: 'Spacer'
            }
        },
        'divider': {
            type: 'layout',
            category: 'layout',
            title: 'Divider',
            icon: 'fas fa-minus',
            defaultProps: {
                width: 300,
                height: 2,
                color: '#e5e7eb',
                dividerStyle: 'solid',
                thickness: 1,
                dividerColor: '#ddd',
                dividerWidth: 80,
                orientation: 'horizontal',
                dividerText: ''
            }
        },
        'icon': {
            type: 'layout',
            category: 'layout',
            title: 'Icon',
            icon: 'fas fa-icons',
            defaultProps: {
                width: 80,
                height: 80,
                iconName: 'fas fa-star',
                color: '#3b82f6',
                size: 48,
                showBackground: false,
                bgColor: '#e5e7eb'
            }
        },
        'text-label': {
            type: 'text',
            category: 'layout',
            title: 'Text Label',
            icon: 'fas fa-tag',
            defaultProps: {
                width: 150,
                height: 40,
                text: 'Label',
                fontSize: 14,
                color: '#666666'
            }
        },
        'image': {
            type: 'media',
            category: 'layout',
            title: 'Image',
            icon: 'fas fa-image',
            defaultProps: {
                width: 300,
                height: 200,
                src: '',
                alt: 'Image',
                fit: 'contain',
                position: 'center',
                filter: 'none'
            }
        }
    }
};

// Event Types
window.EventTypes = {
    // Component Events
    COMPONENT_ADDED: 'component:added',
    COMPONENT_REMOVED: 'component:removed',
    COMPONENT_SELECTED: 'component:selected',
    COMPONENT_UPDATED: 'component:updated',
    COMPONENT_RESIZED: 'component:resized',
    COMPONENT_MOVED: 'component:moved',
    COMPONENT_DUPLICATED: 'component:duplicated',

    // Canvas Events
    CANVAS_CLEARED: 'canvas:cleared',
    CANVAS_SAVED: 'canvas:saved',
    CANVAS_LOADED: 'canvas:loaded',
    CANVAS_EXPORTED: 'canvas:exported',

    // UI Events
    THEME_CHANGED: 'theme:changed',
    SIDEBAR_TOGGLED: 'sidebar:toggled',
    PROPERTIES_PANEL_UPDATED: 'properties:updated',

    // Drag & Drop Events
    DRAG_STARTED: 'drag:started',
    DRAG_ENDED: 'drag:ended',
    DROP_COMPLETED: 'drop:completed',

    // History Events
    HISTORY_CHANGED: 'history:changed',
    HISTORY_UNDO: 'history:undo',
    HISTORY_REDO: 'history:redo',

    // Error Events
    ERROR_OCCURRED: 'error:occurred',
    WARNING_SHOWN: 'warning:shown'
};

// Utility Functions
window.ConfigUtils = {
    // Get component template
    getComponentTemplate: function (type) {
        // Search through all categories
        const categories = window.AppConfig.componentTemplates;
        for (const category in categories) {
            if (categories[category][type]) {
                return categories[category][type];
            }
        }
        return null;
    },

    // Get components by category
    getComponentsByCategory: function (categoryId) {
        const category = window.AppConfig.componentTemplates[categoryId];
        if (!category) return [];
        return Object.values(category);
    },

    // Get component default size
    getDefaultSize: function (type) {
        const template = this.getComponentTemplate(type);
        if (template && template.defaultProps) {
            return {
                width: template.defaultProps.width || window.AppConfig.components.defaultSize.width,
                height: template.defaultProps.height || window.AppConfig.components.defaultSize.height
            };
        }
        return window.AppConfig.components.defaultSize;
    },

    // Validate component size
    validateSize: function (type, width, height) {
        const minSize = AppConfig.components.minSize[type] || AppConfig.components.minSize;
        const maxSize = AppConfig.components.maxSize;

        return {
            width: Math.max(minSize.width, Math.min(width, maxSize.width)),
            height: Math.max(minSize.height, Math.min(height, maxSize.height))
        };
    },

    // Get theme configuration
    getThemeConfig: function (theme) {
        const themes = {
            light: {
                name: 'Light',
                colors: {
                    primary: '#2563eb',
                    secondary: '#64748b',
                    background: '#ffffff',
                    surface: '#f8fafc',
                    text: '#0f172a'
                }
            },
            dark: {
                name: 'Dark',
                colors: {
                    primary: '#3b82f6',
                    secondary: '#94a3b8',
                    background: '#0f172a',
                    surface: '#1e293b',
                    text: '#f8fafc'
                }
            },
            corporate: {
                name: 'Corporate',
                colors: {
                    primary: '#1f2937',
                    secondary: '#6b7280',
                    background: '#ffffff',
                    surface: '#f9fafb',
                    text: '#111827'
                }
            },
            minimal: {
                name: 'Minimal',
                colors: {
                    primary: '#000000',
                    secondary: '#888888',
                    background: '#fefefe',
                    surface: '#fdfdfd',
                    text: '#222222'
                }
            }
        };

        return themes[theme] || themes.light;
    },

    // Check if feature is enabled
    isEnabled: function (feature) {
        return AppConfig.features && AppConfig.features[feature] === true;
    },

    // Get animation duration
    getAnimationDuration: function (speed) {
        return AppConfig.animations.durations[speed] || AppConfig.animations.durations.normal;
    },

    // Check if animations should be reduced
    shouldReduceMotion: function () {
        return AppConfig.animations.reducedMotion ||
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
};

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        AppConfig,
        ComponentTemplates,
        EventTypes,
        ConfigUtils
    };
}