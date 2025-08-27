// Main application controller
class ExpenseSharingApp {
    constructor() {
        this.currentPage = 'dashboard';
        this.currentUser = null;
        this.isInitialized = false;
        
        this.init();
    }

    async init() {
        try {
            // Wait for DOM to be ready
            if (document.readyState === 'loading') {
                document.addEventListener('DOMContentLoaded', () => this.initialize());
            } else {
                await this.initialize();
            }
        } catch (error) {
            console.error('Failed to initialize app:', error);
            this.showError('Failed to initialize application');
        }
    }

    async initialize() {
        console.log('Initializing Expense Sharing App...');
        
        try {
            // Initialize core systems
            await this.initializeCoreComponents();
            
            // Set up navigation
            this.setupNavigation();
            
            // Set up global event listeners
            this.setupGlobalEventListeners();
            
            // Load initial data
            await this.loadInitialData();
            
            // Show initial page
            this.showPage('dashboard');
            
            // Set up message handlers
            this.setupMessageHandlers();
            
            // Set up keyboard shortcuts
            this.setupKeyboardShortcuts();
            
            this.isInitialized = true;
            console.log('App initialized successfully');
            
            // Dispatch app ready event
            window.dispatchEvent(new CustomEvent('appReady'));
            
        } catch (error) {
            console.error('Error during initialization:', error);
            this.showError('Failed to initialize application');
        }
    }

    async initializeCoreComponents() {
        // Wait for all core components to be ready
        const initPromises = [];
        
        // Initialize i18n
        if (window.i18n) {
            initPromises.push(window.i18n.init());
        }
        
        // Initialize currency manager
        if (window.currencyManager) {
            initPromises.push(window.currencyManager.init());
        }
        
        // Initialize theme manager (already initialized)
        
        await Promise.all(initPromises);
    }

    setupNavigation() {
        const navLinks = document.querySelectorAll('.nav-link');
        navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                const page = link.getAttribute('data-page');
                
                // If it's a regular link (like Home), let it navigate normally
                if (!page) {
                    return; // Don't prevent default, let the browser handle the navigation
                }
                
                // Only prevent default for SPA navigation
                e.preventDefault();
                this.showPage(page);
            });
        });
    }

    setupGlobalEventListeners() {
        // Error message close buttons
        const errorClose = document.querySelector('#error-message .error-close');
        if (errorClose) {
            errorClose.addEventListener('click', () => {
                document.getElementById('error-message').classList.add('hidden');
            });
        }

        // Success message close buttons
        const successClose = document.querySelector('#success-message .success-close');
        if (successClose) {
            successClose.addEventListener('click', () => {
                document.getElementById('success-message').classList.add('hidden');
            });
        }

        // Listen for language changes
        window.addEventListener('languageChanged', (e) => {
            console.log('Language changed to:', e.detail.language);
            this.updateDashboard();
        });

        // Listen for currency changes
        window.addEventListener('currencyChanged', (e) => {
            console.log('Currency changed to:', e.detail.currency);
            this.updateDashboard();
        });

        // Listen for theme changes
        window.addEventListener('themeChanged', (e) => {
            console.log('Theme changed to:', e.detail.theme);
        });

        // Handle browser back/forward
        window.addEventListener('popstate', (e) => {
            if (e.state && e.state.page) {
                this.showPage(e.state.page, false);
            }
        });

        // Handle online/offline status
        window.addEventListener('online', () => {
            this.showSuccess('Connection restored');
            this.refreshData();
        });

        window.addEventListener('offline', () => {
            this.showError('Connection lost. Some features may not work.');
        });
    }

    setupMessageHandlers() {
        // Auto-hide messages after timeout
        const autoHideMessage = (messageElement, timeout = 5000) => {
            if (messageElement && !messageElement.classList.contains('hidden')) {
                setTimeout(() => {
                    messageElement.classList.add('hidden');
                }, timeout);
            }
        };

        // Observer for message visibility changes
        const messageObserver = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                if (mutation.type === 'attributes' && mutation.attributeName === 'class') {
                    const element = mutation.target;
                    if (element.id === 'error-message' && !element.classList.contains('hidden')) {
                        autoHideMessage(element, 5000);
                    } else if (element.id === 'success-message' && !element.classList.contains('hidden')) {
                        autoHideMessage(element, 3000);
                    }
                }
            });
        });

        const errorMessage = document.getElementById('error-message');
        const successMessage = document.getElementById('success-message');
        
        if (errorMessage) {
            messageObserver.observe(errorMessage, { attributes: true });
        }
        if (successMessage) {
            messageObserver.observe(successMessage, { attributes: true });
        }
    }

    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Skip if user is typing in an input
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.isContentEditable) {
                return;
            }

            // Navigation shortcuts (Alt + number)
            if (e.altKey && !e.ctrlKey && !e.shiftKey) {
                switch (e.key) {
                    case '1':
                        e.preventDefault();
                        this.showPage('dashboard');
                        break;
                    case '2':
                        e.preventDefault();
                        this.showPage('groups');
                        break;
                    case '3':
                        e.preventDefault();
                        this.showPage('expenses');
                        break;
                    case '4':
                        e.preventDefault();
                        this.showPage('users');
                        break;
                }
            }

            // Global shortcuts
            if (e.ctrlKey || e.metaKey) {
                switch (e.key) {
                    case 'k':
                        e.preventDefault();
                        // Focus search if available
                        const searchInput = document.querySelector('input[type="search"], input[placeholder*="search" i]');
                        if (searchInput) {
                            searchInput.focus();
                        }
                        break;
                    case 'r':
                        e.preventDefault();
                        this.refreshData();
                        break;
                }
            }

            // Escape key to close modals
            if (e.key === 'Escape') {
                const openModal = document.querySelector('.modal.show');
                if (openModal) {
                    const closeButton = openModal.querySelector('.modal-close');
                    if (closeButton) {
                        closeButton.click();
                    }
                }
            }
        });
    }

    async loadInitialData() {
        try {
            // Load dashboard data
            await this.updateDashboard();
        } catch (error) {
            console.error('Error loading initial data:', error);
        }
    }

    showPage(pageName, updateHistory = true) {
        if (!pageName || pageName === this.currentPage) return;

        // Hide all pages
        document.querySelectorAll('.page').forEach(page => {
            page.classList.remove('active');
        });

        // Show target page
        const targetPage = document.getElementById(`${pageName}-page`);
        if (targetPage) {
            targetPage.classList.add('active');
            this.currentPage = pageName;

            // Update navigation
            document.querySelectorAll('.nav-link').forEach(link => {
                link.classList.remove('active');
            });

            const activeNavLink = document.querySelector(`[data-page="${pageName}"]`);
            if (activeNavLink) {
                activeNavLink.classList.add('active');
            }

            // Update browser history
            if (updateHistory) {
                const url = pageName === 'dashboard' ? '/' : `/${pageName}`;
                history.pushState({ page: pageName }, '', url);
            }

            // Update page title
            this.updatePageTitle(pageName);

            // Dispatch page change event
            window.dispatchEvent(new CustomEvent('pageChanged', {
                detail: { page: pageName }
            }));

            console.log(`Navigated to page: ${pageName}`);
        }
    }

    updatePageTitle(pageName) {
        const baseTitle = window.i18n ? window.i18n.translate('app.title') : 'Expense Sharing App';
        let pageTitle = baseTitle;

        if (pageName !== 'dashboard' && window.i18n) {
            const pageKey = `nav.${pageName}`;
            const pageTranslation = window.i18n.translate(pageKey);
            if (pageTranslation !== pageKey) {
                pageTitle = `${pageTranslation} - ${baseTitle}`;
            }
        }

        document.title = pageTitle;
    }

    async updateDashboard() {
        try {
            // Get dashboard elements
            const totalGroupsEl = document.getElementById('total-groups');
            const totalExpensesEl = document.getElementById('total-expenses');
            const userBalanceEl = document.getElementById('user-balance');
            const recentActivityEl = document.getElementById('recent-activity');

            // Load data
            const [groups, users] = await Promise.all([
                window.api.getGroups().catch(() => []),
                window.api.getUsers().catch(() => [])
            ]);

            // Count total expenses across all groups
            let totalExpenses = 0;
            const recentActivities = [];

            for (const group of groups) {
                try {
                    const expenses = await window.api.getGroupExpenses(group.id);
                    totalExpenses += expenses.length;
                    
                    // Add recent expenses to activity
                    expenses.slice(0, 3).forEach(expense => {
                        recentActivities.push({
                            type: 'expense',
                            description: expense.description,
                            amount: expense.amount,
                            currency: expense.currency,
                            group: group.name,
                            date: expense.created_at
                        });
                    });
                } catch (error) {
                    console.warn(`Failed to load expenses for group ${group.id}`);
                }
            }

            // Update dashboard numbers
            if (totalGroupsEl) {
                totalGroupsEl.textContent = groups.length;
            }

            if (totalExpensesEl) {
                totalExpensesEl.textContent = totalExpenses;
            }

            // For now, show placeholder balance
            if (userBalanceEl) {
                const currency = window.currencyManager ? window.currencyManager.getCurrentCurrency() : 'USD';
                const formattedBalance = window.currencyManager ? 
                    window.currencyManager.formatAmount(0, currency) : 
                    `${currency} 0.00`;
                userBalanceEl.textContent = formattedBalance;
            }

            // Update recent activity
            if (recentActivityEl) {
                if (recentActivities.length === 0) {
                    const noActivityText = window.i18n ? 
                        window.i18n.translate('dashboard.no_activity') : 
                        'No recent activity';
                    recentActivityEl.innerHTML = `<p class="text-muted">${noActivityText}</p>`;
                } else {
                    // Sort by date and take most recent
                    recentActivities.sort((a, b) => new Date(b.date) - new Date(a.date));
                    const recentItems = recentActivities.slice(0, 5);

                    recentActivityEl.innerHTML = recentItems.map(activity => {
                        const formattedAmount = window.currencyManager ? 
                            window.currencyManager.formatAmount(activity.amount, activity.currency) :
                            `${activity.currency} ${activity.amount}`;

                        const formattedDate = window.i18n ? 
                            window.i18n.formatRelativeTime(new Date(activity.date)) :
                            new Date(activity.date).toLocaleDateString();

                        return `
                            <div class="activity-item">
                                <div>
                                    <strong>${this.escapeHtml(activity.description)}</strong>
                                    <br>
                                    <small class="text-muted">${this.escapeHtml(activity.group)}</small>
                                </div>
                                <div class="text-right">
                                    <div class="text-primary">${formattedAmount}</div>
                                    <small class="text-muted">${formattedDate}</small>
                                </div>
                            </div>
                        `;
                    }).join('');
                }
            }

        } catch (error) {
            console.error('Error updating dashboard:', error);
        }
    }

    async refreshData() {
        try {
            this.showLoading();
            
            // Refresh current page data
            switch (this.currentPage) {
                case 'dashboard':
                    await this.updateDashboard();
                    break;
                case 'groups':
                    if (window.groupsManager) {
                        await window.groupsManager.refresh();
                    }
                    break;
                case 'expenses':
                    if (window.expensesManager) {
                        await window.expensesManager.refresh();
                    }
                    break;
                case 'users':
                    // Users refresh would go here
                    break;
            }
            
            this.showSuccess('Data refreshed');
        } catch (error) {
            console.error('Error refreshing data:', error);
            this.showError('Failed to refresh data');
        } finally {
            this.hideLoading();
        }
    }

    showLoading() {
        const loading = document.getElementById('loading');
        if (loading) {
            loading.classList.remove('hidden');
        }
    }

    hideLoading() {
        const loading = document.getElementById('loading');
        if (loading) {
            loading.classList.add('hidden');
        }
    }

    showError(message) {
        const errorElement = document.getElementById('error-message');
        if (errorElement) {
            errorElement.querySelector('.error-text').textContent = message;
            errorElement.classList.remove('hidden');
        }
    }

    showSuccess(message) {
        const successElement = document.getElementById('success-message');
        if (successElement) {
            successElement.querySelector('.success-text').textContent = message;
            successElement.classList.remove('hidden');
        }
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // Public API methods
    getCurrentPage() {
        return this.currentPage;
    }

    isReady() {
        return this.isInitialized;
    }

    // Health check
    async healthCheck() {
        try {
            const health = await window.api.healthCheck();
            console.log('Health check:', health);
            return health;
        } catch (error) {
            console.error('Health check failed:', error);
            return null;
        }
    }

    // Export app state
    exportState() {
        return {
            currentPage: this.currentPage,
            theme: window.themeManager ? window.themeManager.getCurrentTheme() : 'light',
            language: window.i18n ? window.i18n.getCurrentLanguage() : 'en',
            currency: window.currencyManager ? window.currencyManager.getCurrentCurrency() : 'USD'
        };
    }

    // Import app state
    async importState(state) {
        if (state.theme && window.themeManager) {
            window.themeManager.setTheme(state.theme);
        }
        
        if (state.language && window.i18n) {
            await window.i18n.setLanguage(state.language);
        }
        
        if (state.currency && window.currencyManager) {
            window.currencyManager.setCurrentCurrency(state.currency);
        }
        
        if (state.currentPage) {
            this.showPage(state.currentPage);
        }
    }
}

// Initialize the application
const app = new ExpenseSharingApp();

// Make app globally available
window.app = app;

// Service Worker registration (for future PWA features)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        // Service worker would be registered here for PWA functionality
        console.log('Service Worker support detected');
    });
}

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ExpenseSharingApp;
}
