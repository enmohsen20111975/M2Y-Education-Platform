// Template System - Pre-built dashboard templates
class TemplateManager {
    constructor(dashboardBuilder) {
        this.dashboard = dashboardBuilder;
        this.templates = this.initTemplates();
        
        this.init();
    }
    
    init() {
        this.setupEventListeners();
    }
    
    setupEventListeners() {
        const templatesBtn = document.getElementById('templates-btn');
        if (templatesBtn) {
            templatesBtn.addEventListener('click', () => this.showTemplateGallery());
        }
    }
    
    initTemplates() {
        return {
            'sales-dashboard': {
                id: 'sales-dashboard',
                name: 'Sales Dashboard',
                description: 'Track sales performance with charts and KPIs',
                category: 'business',
                icon: 'fas fa-chart-line',
                thumbnail: null,
                components: [
                    {
                        type: 'kpi-card',
                        props: {
                            x: 50,
                            y: 50,
                            width: 280,
                            height: 150,
                            backgroundColor: '#3b82f6',
                            color: '#ffffff',
                            title: 'Total Revenue',
                            value: '$124,500',
                            trend: '+12%',
                            icon: 'dollar-sign'
                        }
                    },
                    {
                        type: 'kpi-card',
                        props: {
                            x: 360,
                            y: 50,
                            width: 280,
                            height: 150,
                            backgroundColor: '#10b981',
                            color: '#ffffff',
                            title: 'Total Sales',
                            value: '1,247',
                            trend: '+8%',
                            icon: 'shopping-cart'
                        }
                    },
                    {
                        type: 'kpi-card',
                        props: {
                            x: 670,
                            y: 50,
                            width: 280,
                            height: 150,
                            backgroundColor: '#f59e0b',
                            color: '#ffffff',
                            title: 'New Customers',
                            value: '342',
                            trend: '+15%',
                            icon: 'users'
                        }
                    },
                    {
                        type: 'chart-bar',
                        props: {
                            x: 50,
                            y: 230,
                            width: 600,
                            height: 350,
                            title: 'Monthly Sales',
                            backgroundColor: '#ffffff',
                            borderColor: '#e5e7eb'
                        }
                    },
                    {
                        type: 'chart-line',
                        props: {
                            x: 680,
                            y: 230,
                            width: 470,
                            height: 350,
                            title: 'Revenue Trend',
                            backgroundColor: '#ffffff',
                            borderColor: '#e5e7eb'
                        }
                    }
                ]
            },
            'analytics-dashboard': {
                id: 'analytics-dashboard',
                name: 'Analytics Dashboard',
                description: 'Monitor website analytics and user behavior',
                category: 'analytics',
                icon: 'fas fa-chart-pie',
                thumbnail: null,
                components: [
                    {
                        type: 'kpi-card',
                        props: {
                            x: 50,
                            y: 50,
                            width: 250,
                            height: 130,
                            backgroundColor: '#8b5cf6',
                            color: '#ffffff',
                            title: 'Page Views',
                            value: '45.2K',
                            trend: '+23%',
                            icon: 'eye'
                        }
                    },
                    {
                        type: 'kpi-card',
                        props: {
                            x: 330,
                            y: 50,
                            width: 250,
                            height: 130,
                            backgroundColor: '#ec4899',
                            color: '#ffffff',
                            title: 'Unique Visitors',
                            value: '12.8K',
                            trend: '+18%',
                            icon: 'user'
                        }
                    },
                    {
                        type: 'kpi-card',
                        props: {
                            x: 610,
                            y: 50,
                            width: 250,
                            height: 130,
                            backgroundColor: '#06b6d4',
                            color: '#ffffff',
                            title: 'Bounce Rate',
                            value: '32.5%',
                            trend: '-5%',
                            icon: 'chart-line'
                        }
                    },
                    {
                        type: 'kpi-card',
                        props: {
                            x: 890,
                            y: 50,
                            width: 250,
                            height: 130,
                            backgroundColor: '#14b8a6',
                            color: '#ffffff',
                            title: 'Avg. Session',
                            value: '4m 32s',
                            trend: '+7%',
                            icon: 'clock'
                        }
                    },
                    {
                        type: 'chart-line',
                        props: {
                            x: 50,
                            y: 210,
                            width: 550,
                            height: 320,
                            title: 'Traffic Over Time',
                            backgroundColor: '#ffffff'
                        }
                    },
                    {
                        type: 'chart-pie',
                        props: {
                            x: 630,
                            y: 210,
                            width: 510,
                            height: 320,
                            title: 'Traffic Sources',
                            backgroundColor: '#ffffff'
                        }
                    },
                    {
                        type: 'table-basic',
                        props: {
                            x: 50,
                            y: 560,
                            width: 1090,
                            height: 200,
                            title: 'Top Pages',
                            backgroundColor: '#ffffff'
                        }
                    }
                ]
            },
            'kpi-monitor': {
                id: 'kpi-monitor',
                name: 'KPI Monitor',
                description: 'Real-time business metrics monitoring',
                category: 'business',
                icon: 'fas fa-tachometer-alt',
                thumbnail: null,
                components: [
                    {
                        type: 'text-heading',
                        props: {
                            x: 50,
                            y: 30,
                            width: 400,
                            height: 60,
                            text: 'Business Performance',
                            fontSize: 32,
                            fontWeight: 'bold',
                            color: '#1f2937'
                        }
                    },
                    {
                        type: 'kpi-card',
                        props: {
                            x: 50,
                            y: 120,
                            width: 350,
                            height: 180,
                            backgroundColor: '#6366f1',
                            color: '#ffffff',
                            title: 'Monthly Revenue',
                            value: '$284,500',
                            trend: '+24%',
                            icon: 'dollar-sign'
                        }
                    },
                    {
                        type: 'kpi-card',
                        props: {
                            x: 430,
                            y: 120,
                            width: 350,
                            height: 180,
                            backgroundColor: '#ef4444',
                            color: '#ffffff',
                            title: 'Active Users',
                            value: '8,542',
                            trend: '+12%',
                            icon: 'users'
                        }
                    },
                    {
                        type: 'kpi-card',
                        props: {
                            x: 810,
                            y: 120,
                            width: 350,
                            height: 180,
                            backgroundColor: '#22c55e',
                            color: '#ffffff',
                            title: 'Conversion Rate',
                            value: '3.2%',
                            trend: '+0.8%',
                            icon: 'percentage'
                        }
                    },
                    {
                        type: 'chart-gauge',
                        props: {
                            x: 50,
                            y: 330,
                            width: 350,
                            height: 280,
                            title: 'Goal Progress',
                            backgroundColor: '#ffffff',
                            value: 75
                        }
                    },
                    {
                        type: 'progress-bar',
                        props: {
                            x: 430,
                            y: 330,
                            width: 730,
                            height: 80,
                            title: 'Q4 Target Achievement',
                            value: 68,
                            backgroundColor: '#ffffff'
                        }
                    },
                    {
                        type: 'chart-bar',
                        props: {
                            x: 430,
                            y: 440,
                            width: 730,
                            height: 170,
                            title: 'Weekly Performance',
                            backgroundColor: '#ffffff'
                        }
                    }
                ]
            },
            'financial-report': {
                id: 'financial-report',
                name: 'Financial Report',
                description: 'Comprehensive financial overview',
                category: 'finance',
                icon: 'fas fa-money-bill-wave',
                thumbnail: null,
                components: [
                    {
                        type: 'text-heading',
                        props: {
                            x: 50,
                            y: 30,
                            width: 600,
                            height: 50,
                            text: 'Financial Overview - Q4 2025',
                            fontSize: 28,
                            fontWeight: 'bold'
                        }
                    },
                    {
                        type: 'kpi-card',
                        props: {
                            x: 50,
                            y: 110,
                            width: 270,
                            height: 140,
                            backgroundColor: '#0ea5e9',
                            color: '#ffffff',
                            title: 'Net Income',
                            value: '$458K',
                            trend: '+18%'
                        }
                    },
                    {
                        type: 'kpi-card',
                        props: {
                            x: 350,
                            y: 110,
                            width: 270,
                            height: 140,
                            backgroundColor: '#a855f7',
                            color: '#ffffff',
                            title: 'Total Assets',
                            value: '$2.4M',
                            trend: '+5%'
                        }
                    },
                    {
                        type: 'kpi-card',
                        props: {
                            x: 650,
                            y: 110,
                            width: 270,
                            height: 140,
                            backgroundColor: '#f97316',
                            color: '#ffffff',
                            title: 'ROI',
                            value: '24.5%',
                            trend: '+3.2%'
                        }
                    },
                    {
                        type: 'chart-area',
                        props: {
                            x: 50,
                            y: 280,
                            width: 550,
                            height: 300,
                            title: 'Revenue & Expenses',
                            backgroundColor: '#ffffff'
                        }
                    },
                    {
                        type: 'chart-donut',
                        props: {
                            x: 630,
                            y: 280,
                            width: 520,
                            height: 300,
                            title: 'Expense Breakdown',
                            backgroundColor: '#ffffff'
                        }
                    }
                ]
            },
            'blank-canvas': {
                id: 'blank-canvas',
                name: 'Blank Canvas',
                description: 'Start from scratch with an empty canvas',
                category: 'starter',
                icon: 'fas fa-file',
                thumbnail: null,
                components: []
            }
        };
    }
    
    showTemplateGallery() {
        const modal = this.createTemplateModal();
        document.body.appendChild(modal);
        
        // Animate in
        requestAnimationFrame(() => {
            modal.classList.add('active');
        });
    }
    
    createTemplateModal() {
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.id = 'template-modal';
        
        modal.innerHTML = `
            <div class="modal-content template-gallery">
                <div class="modal-header">
                    <h2><i class="fas fa-template"></i> Dashboard Templates</h2>
                    <button class="modal-close">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    <div class="template-grid">
                        ${this.renderTemplateCards()}
                    </div>
                </div>
            </div>
        `;
        
        // Event listeners
        modal.querySelector('.modal-close').addEventListener('click', () => this.closeModal(modal));
        modal.addEventListener('click', (e) => {
            if (e.target === modal) this.closeModal(modal);
        });
        
        // Template card clicks
        modal.querySelectorAll('.template-card').forEach(card => {
            card.addEventListener('click', () => {
                const templateId = card.dataset.templateId;
                this.applyTemplate(templateId);
                this.closeModal(modal);
            });
        });
        
        return modal;
    }
    
    renderTemplateCards() {
        return Object.values(this.templates).map(template => `
            <div class="template-card" data-template-id="${template.id}">
                <div class="template-preview">
                    <i class="${template.icon}"></i>
                    <div class="template-overlay">
                        <button class="btn btn-primary">Use Template</button>
                    </div>
                </div>
                <div class="template-info">
                    <h3>${template.name}</h3>
                    <p>${template.description}</p>
                    <div class="template-meta">
                        <span class="template-category">${template.category}</span>
                        <span class="template-count">${template.components.length} components</span>
                    </div>
                </div>
            </div>
        `).join('');
    }
    
    applyTemplate(templateId) {
        const template = this.templates[templateId];
        if (!template) {
            console.error('Template not found:', templateId);
            return;
        }
        
        // Confirm if there are existing components
        if (this.dashboard.components.size > 0) {
            if (!confirm('This will replace your current dashboard. Continue?')) {
                return;
            }
        }
        
        console.log(`Applying template: ${template.name}`);
        
        // Clear existing components
        this.dashboard.components.clear();
        if (this.dashboard.canvas) {
            this.dashboard.canvas.innerHTML = '';
        }
        
        // Add template components
        template.components.forEach(compData => {
            this.dashboard.addComponent(compData.type, compData.props);
        });
        
        // Update project name
        if (this.dashboard.storageManager) {
            this.dashboard.projectName = template.name;
            this.dashboard.storageManager.saveProject();
        }
        
        // Show success message
        this.showNotification(`Template "${template.name}" applied successfully!`, 'success');
        
        console.log(`✅ Template applied: ${template.components.length} components added`);
    }
    
    closeModal(modal) {
        modal.classList.remove('active');
        setTimeout(() => {
            modal.remove();
        }, 300);
    }
    
    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : 'info-circle'}"></i>
            <span>${message}</span>
        `;
        
        document.body.appendChild(notification);
        
        requestAnimationFrame(() => {
            notification.classList.add('show');
        });
        
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }
}

// Export for use in other modules
window.TemplateManager = TemplateManager;
