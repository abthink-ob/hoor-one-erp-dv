/**
 * HOOR ONE ERP - AI Assistant Module
 * Intelligent analytics, predictive insights, and automated recommendations
 */

window.aiModule = {
    title: 'AI Assistant',
    icon: 'fas fa-robot',
    defaultWidth: 1000,
    defaultHeight: 700,
    
    // Module data
    data: {
        insights: [],
        predictions: [],
        recommendations: [],
        aiStats: {
            totalInsights: 0,
            accuracyRate: 0,
            recommendationsAccepted: 0,
            timeSaved: 0
        }
    },
    
    // Module state
    state: {
        currentView: 'dashboard', // dashboard, insights, predictions, recommendations
        selectedInsight: null,
        filters: {
            category: 'all',
            timeRange: 'month',
            priority: 'all'
        }
    },
    
    // Initialize module
    init(window) {
        console.log('Initializing AI Module');
        this.window = window;
        this.loadData();
        this.bindEvents();
        this.updateAIStats();
    },
    
    // Load module data
    loadData() {
        this.data.insights = [
            {
                id: 'INS-001',
                title: 'Sales Trend Analysis',
                category: 'sales',
                priority: 'high',
                description: 'Sales have increased by 15% this month compared to last month',
                confidence: 95,
                impact: 'positive',
                date: new Date('2024-01-15'),
                recommendations: ['Continue current marketing strategy', 'Consider expanding product line']
            },
            {
                id: 'INS-002',
                title: 'Inventory Optimization',
                category: 'inventory',
                priority: 'medium',
                description: '8 products are running low on stock and need reordering',
                confidence: 88,
                impact: 'warning',
                date: new Date('2024-01-14'),
                recommendations: ['Reorder low stock items', 'Review reorder points']
            }
        ];
        
        this.data.predictions = [
            {
                id: 'PRED-001',
                title: 'Sales Forecast',
                category: 'sales',
                timeframe: 'next_month',
                prediction: 'Sales are expected to increase by 12% next month',
                confidence: 87,
                factors: ['Seasonal trends', 'Marketing campaigns', 'Customer behavior'],
                date: new Date('2024-01-15')
            }
        ];
        
        this.data.recommendations = [
            {
                id: 'REC-001',
                title: 'Optimize Inventory Levels',
                category: 'inventory',
                priority: 'high',
                description: 'Adjust reorder points for 5 products to reduce stockouts',
                expectedBenefit: 'Reduce stockouts by 30%',
                effort: 'low',
                status: 'pending',
                date: new Date('2024-01-15')
            }
        ];
    },
    
    // Bind module events
    bindEvents() {
        const content = this.window.element.querySelector('.window-content');
        
        content.addEventListener('click', (e) => {
            if (e.target.classList.contains('nav-btn')) {
                this.switchView(e.target.dataset.view);
            }
        });
    },
    
    // Render module content
    render() {
        return `
            <div class="ai-module">
                <div class="window-toolbar">
                    <div class="window-toolbar-section">
                        <button class="toolbar-btn nav-btn ${this.state.currentView === 'dashboard' ? 'active' : ''}" data-view="dashboard">
                            <i class="fas fa-tachometer-alt"></i>
                            Dashboard
                        </button>
                        <button class="toolbar-btn nav-btn ${this.state.currentView === 'insights' ? 'active' : ''}" data-view="insights">
                            <i class="fas fa-lightbulb"></i>
                            Insights
                        </button>
                        <button class="toolbar-btn nav-btn ${this.state.currentView === 'predictions' ? 'active' : ''}" data-view="predictions">
                            <i class="fas fa-crystal-ball"></i>
                            Predictions
                        </button>
                        <button class="toolbar-btn nav-btn ${this.state.currentView === 'recommendations' ? 'active' : ''}" data-view="recommendations">
                            <i class="fas fa-magic"></i>
                            Recommendations
                        </button>
                    </div>
                </div>
                
                <div class="ai-content">
                    ${this.renderCurrentView()}
                </div>
            </div>
        `;
    },
    
    // Render current view
    renderCurrentView() {
        switch (this.state.currentView) {
            case 'dashboard':
                return this.renderDashboard();
            case 'insights':
                return this.renderInsights();
            case 'predictions':
                return this.renderPredictions();
            case 'recommendations':
                return this.renderRecommendations();
            default:
                return this.renderDashboard();
        }
    },
    
    // Render dashboard
    renderDashboard() {
        return `
            <div class="ai-dashboard">
                <div class="dashboard-header">
                    <h2>AI Assistant Dashboard</h2>
                    <p>Intelligent insights and recommendations for your business</p>
                </div>
                
                <div class="ai-stats">
                    <div class="stat-card">
                        <div class="stat-icon">
                            <i class="fas fa-lightbulb"></i>
                        </div>
                        <div class="stat-info">
                            <div class="stat-value">${this.data.aiStats.totalInsights}</div>
                            <div class="stat-label">Total Insights</div>
                        </div>
                    </div>
                    
                    <div class="stat-card">
                        <div class="stat-icon">
                            <i class="fas fa-bullseye"></i>
                        </div>
                        <div class="stat-info">
                            <div class="stat-value">${this.data.aiStats.accuracyRate}%</div>
                            <div class="stat-label">Accuracy Rate</div>
                        </div>
                    </div>
                    
                    <div class="stat-card">
                        <div class="stat-icon">
                            <i class="fas fa-check-circle"></i>
                        </div>
                        <div class="stat-info">
                            <div class="stat-value">${this.data.aiStats.recommendationsAccepted}</div>
                            <div class="stat-label">Accepted Recommendations</div>
                        </div>
                    </div>
                    
                    <div class="stat-card">
                        <div class="stat-icon">
                            <i class="fas fa-clock"></i>
                        </div>
                        <div class="stat-info">
                            <div class="stat-value">${this.data.aiStats.timeSaved}h</div>
                            <div class="stat-label">Time Saved</div>
                        </div>
                    </div>
                </div>
                
                <div class="ai-content-grid">
                    <div class="content-section">
                        <h3>Recent Insights</h3>
                        <div class="insights-list">
                            ${this.data.insights.slice(0, 3).map(insight => `
                                <div class="insight-item">
                                    <div class="insight-header">
                                        <div class="insight-title">${insight.title}</div>
                                        <div class="insight-confidence">${insight.confidence}%</div>
                                    </div>
                                    <div class="insight-description">${insight.description}</div>
                                    <div class="insight-meta">
                                        <span class="insight-category">${insight.category}</span>
                                        <span class="insight-priority ${insight.priority}">${insight.priority}</span>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                    
                    <div class="content-section">
                        <h3>Active Recommendations</h3>
                        <div class="recommendations-list">
                            ${this.data.recommendations.map(rec => `
                                <div class="recommendation-item">
                                    <div class="recommendation-title">${rec.title}</div>
                                    <div class="recommendation-description">${rec.description}</div>
                                    <div class="recommendation-benefit">${rec.expectedBenefit}</div>
                                    <div class="recommendation-actions">
                                        <button class="btn btn-sm btn-primary">Accept</button>
                                        <button class="btn btn-sm btn-outline">Decline</button>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                </div>
            </div>
        `;
    },
    
    // Render insights
    renderInsights() {
        return `
            <div class="insights-view">
                <div class="view-header">
                    <h2>AI Insights</h2>
                    <p>Intelligent analysis of your business data</p>
                </div>
                
                <div class="insights-grid">
                    ${this.data.insights.map(insight => `
                        <div class="insight-card">
                            <div class="insight-header">
                                <div class="insight-title">${insight.title}</div>
                                <div class="insight-confidence">
                                    <div class="confidence-bar">
                                        <div class="confidence-fill" style="width: ${insight.confidence}%"></div>
                                    </div>
                                    <span>${insight.confidence}%</span>
                                </div>
                            </div>
                            
                            <div class="insight-content">
                                <div class="insight-description">${insight.description}</div>
                                <div class="insight-impact ${insight.impact}">
                                    <i class="fas fa-${this.getImpactIcon(insight.impact)}"></i>
                                    <span>${insight.impact}</span>
                                </div>
                            </div>
                            
                            <div class="insight-meta">
                                <div class="insight-category">${insight.category}</div>
                                <div class="insight-priority ${insight.priority}">${insight.priority}</div>
                                <div class="insight-date">${Helpers.date.format(insight.date, 'MM/DD/YYYY')}</div>
                            </div>
                            
                            <div class="insight-recommendations">
                                <h4>Recommendations:</h4>
                                <ul>
                                    ${insight.recommendations.map(rec => `<li>${rec}</li>`).join('')}
                                </ul>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    },
    
    // Render predictions
    renderPredictions() {
        return `
            <div class="predictions-view">
                <div class="view-header">
                    <h2>AI Predictions</h2>
                    <p>Forecasts and predictions based on your data</p>
                </div>
                
                <div class="predictions-grid">
                    ${this.data.predictions.map(prediction => `
                        <div class="prediction-card">
                            <div class="prediction-header">
                                <div class="prediction-title">${prediction.title}</div>
                                <div class="prediction-timeframe">${prediction.timeframe}</div>
                            </div>
                            
                            <div class="prediction-content">
                                <div class="prediction-text">${prediction.prediction}</div>
                                <div class="prediction-confidence">
                                    <span>Confidence: ${prediction.confidence}%</span>
                                </div>
                            </div>
                            
                            <div class="prediction-factors">
                                <h4>Key Factors:</h4>
                                <ul>
                                    ${prediction.factors.map(factor => `<li>${factor}</li>`).join('')}
                                </ul>
                            </div>
                            
                            <div class="prediction-meta">
                                <div class="prediction-category">${prediction.category}</div>
                                <div class="prediction-date">${Helpers.date.format(prediction.date, 'MM/DD/YYYY')}</div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    },
    
    // Render recommendations
    renderRecommendations() {
        return `
            <div class="recommendations-view">
                <div class="view-header">
                    <h2>AI Recommendations</h2>
                    <p>Actionable recommendations to improve your business</p>
                </div>
                
                <div class="recommendations-list">
                    ${this.data.recommendations.map(rec => `
                        <div class="recommendation-card">
                            <div class="recommendation-header">
                                <div class="recommendation-title">${rec.title}</div>
                                <div class="recommendation-priority ${rec.priority}">${rec.priority}</div>
                            </div>
                            
                            <div class="recommendation-content">
                                <div class="recommendation-description">${rec.description}</div>
                                <div class="recommendation-benefit">
                                    <strong>Expected Benefit:</strong> ${rec.expectedBenefit}
                                </div>
                                <div class="recommendation-effort">
                                    <strong>Effort Required:</strong> ${rec.effort}
                                </div>
                            </div>
                            
                            <div class="recommendation-meta">
                                <div class="recommendation-category">${rec.category}</div>
                                <div class="recommendation-status ${rec.status}">${rec.status}</div>
                                <div class="recommendation-date">${Helpers.date.format(rec.date, 'MM/DD/YYYY')}</div>
                            </div>
                            
                            <div class="recommendation-actions">
                                <button class="btn btn-primary" onclick="aiModule.acceptRecommendation('${rec.id}')">
                                    <i class="fas fa-check"></i> Accept
                                </button>
                                <button class="btn btn-outline" onclick="aiModule.declineRecommendation('${rec.id}')">
                                    <i class="fas fa-times"></i> Decline
                                </button>
                                <button class="btn btn-ghost" onclick="aiModule.viewRecommendationDetails('${rec.id}')">
                                    <i class="fas fa-info-circle"></i> Details
                                </button>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    },
    
    // Get impact icon
    getImpactIcon(impact) {
        const icons = {
            positive: 'arrow-up',
            negative: 'arrow-down',
            warning: 'exclamation-triangle',
            neutral: 'minus'
        };
        return icons[impact] || 'minus';
    },
    
    // Switch view
    switchView(view) {
        this.state.currentView = view;
        this.refreshView();
    },
    
    // Refresh current view
    refreshView() {
        const content = this.window.element.querySelector('.ai-content');
        content.innerHTML = this.renderCurrentView();
        this.bindEvents();
    },
    
    // Update AI statistics
    updateAIStats() {
        this.data.aiStats.totalInsights = this.data.insights.length;
        this.data.aiStats.accuracyRate = 92; // Mock data
        this.data.aiStats.recommendationsAccepted = 15; // Mock data
        this.data.aiStats.timeSaved = 45; // Mock data
    },
    
    // Accept recommendation
    acceptRecommendation(recId) {
        const rec = this.data.recommendations.find(r => r.id === recId);
        if (rec) {
            rec.status = 'accepted';
            this.data.aiStats.recommendationsAccepted++;
            this.refreshView();
            HoorERP.showNotification(`Recommendation "${rec.title}" accepted`, 'success');
        }
    },
    
    // Decline recommendation
    declineRecommendation(recId) {
        const rec = this.data.recommendations.find(r => r.id === recId);
        if (rec) {
            rec.status = 'declined';
            this.refreshView();
            HoorERP.showNotification(`Recommendation "${rec.title}" declined`, 'info');
        }
    },
    
    // View recommendation details
    viewRecommendationDetails(recId) {
        HoorERP.showNotification(`View recommendation details for ${recId}`, 'info');
    }
};
