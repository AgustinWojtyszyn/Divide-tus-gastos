// Custom Modal System
class ModalManager {
    constructor() {
        this.activeModal = null;
        this.confirmCallback = null;
        this.init();
    }

    init() {
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Close modal when clicking backdrop
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal') && e.target.classList.contains('show')) {
                this.hideModal(e.target.id);
            }
        });

        // Close modal with close buttons
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal-close') || e.target.hasAttribute('data-dismiss')) {
                const modal = e.target.closest('.modal');
                if (modal) {
                    this.hideModal(modal.id);
                }
            }
        });

        // Handle confirm modal buttons
        const confirmOkBtn = document.getElementById('confirm-ok-btn');
        const confirmCancelBtn = document.getElementById('confirm-cancel-btn');

        if (confirmOkBtn) {
            confirmOkBtn.addEventListener('click', () => {
                if (this.confirmCallback) {
                    this.confirmCallback(true);
                    this.confirmCallback = null;
                }
                this.hideModal('custom-confirm-modal');
            });
        }

        if (confirmCancelBtn) {
            confirmCancelBtn.addEventListener('click', () => {
                if (this.confirmCallback) {
                    this.confirmCallback(false);
                    this.confirmCallback = null;
                }
                this.hideModal('custom-confirm-modal');
            });
        }

        // ESC key to close modals
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.activeModal) {
                this.hideModal(this.activeModal);
            }
        });
    }

    showModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            // Hide any currently active modal
            if (this.activeModal && this.activeModal !== modalId) {
                this.hideModal(this.activeModal);
            }

            modal.classList.add('show');
            modal.setAttribute('aria-hidden', 'false');
            this.activeModal = modalId;

            // Focus management
            const firstFocusable = modal.querySelector('button, input, select, textarea, [tabindex]:not([tabindex="-1"])');
            if (firstFocusable) {
                setTimeout(() => firstFocusable.focus(), 100);
            }

            // Update translations
            if (window.i18n) {
                window.i18n.updateUI();
            }
        }
    }

    hideModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('show');
            modal.setAttribute('aria-hidden', 'true');
            
            if (this.activeModal === modalId) {
                this.activeModal = null;
            }

            // Reset confirm callback if closing confirm modal
            if (modalId === 'custom-confirm-modal') {
                this.confirmCallback = null;
            }
        }
    }

    // Custom alert function
    showAlert(message, title = null) {
        const modal = document.getElementById('custom-alert-modal');
        const messageEl = document.getElementById('alert-modal-message');
        const titleEl = document.getElementById('alert-modal-title');

        if (messageEl) {
            messageEl.textContent = message;
        }

        if (title && titleEl) {
            titleEl.textContent = title;
        } else if (titleEl && window.i18n) {
            titleEl.textContent = window.i18n.translate('common.info');
        }

        this.showModal('custom-alert-modal');
    }

    // Custom confirm function
    showConfirm(message, callback, title = null) {
        const modal = document.getElementById('custom-confirm-modal');
        const messageEl = document.getElementById('confirm-modal-message');
        const titleEl = document.getElementById('confirm-modal-title');

        if (messageEl) {
            messageEl.textContent = message;
        }

        if (title && titleEl) {
            titleEl.textContent = title;
        } else if (titleEl && window.i18n) {
            titleEl.textContent = window.i18n.translate('common.confirm');
        }

        this.confirmCallback = callback;
        this.showModal('custom-confirm-modal');
    }

    // Show expense details
    showExpenseDetails(expense) {
        const modal = document.getElementById('details-modal');
        const titleEl = document.getElementById('details-modal-title');
        const contentEl = document.getElementById('details-modal-content');

        if (titleEl && window.i18n) {
            titleEl.textContent = window.i18n.translate('expenses.expense_details');
        }

        if (contentEl) {
            const formattedAmount = window.currencyManager ? 
                window.currencyManager.formatAmount(expense.amount, expense.currency) :
                `${expense.currency} ${expense.amount}`;

            const formattedDate = window.i18n ? 
                window.i18n.formatDate(new Date(expense.created_at)) :
                new Date(expense.created_at).toLocaleDateString();

            let splitsHtml = '';
            if (expense.splits && expense.splits.length > 0) {
                const splitsTitle = window.i18n ? window.i18n.translate('expenses.split_details') : 'Split Details';
                splitsHtml = `
                    <div class="details-section">
                        <h4>${splitsTitle}</h4>
                        <div class="splits-list">
                            ${expense.splits.map(split => {
                                const splitAmount = window.currencyManager ? 
                                    window.currencyManager.formatAmount(split.amount, expense.currency) :
                                    `${expense.currency} ${split.amount}`;
                                return `
                                    <div class="split-item">
                                        <span class="split-name">${this.escapeHtml(split.user_name)}</span>
                                        <span class="split-amount">${splitAmount}</span>
                                    </div>
                                `;
                            }).join('')}
                        </div>
                    </div>
                `;
            }

            contentEl.innerHTML = `
                <div class="details-content">
                    <div class="details-section">
                        <div class="details-item">
                            <span class="details-label">${window.i18n ? window.i18n.translate('expenses.description') : 'Description'}:</span>
                            <span class="details-value">${this.escapeHtml(expense.description)}</span>
                        </div>
                        <div class="details-item">
                            <span class="details-label">${window.i18n ? window.i18n.translate('expenses.total_amount') : 'Total Amount'}:</span>
                            <span class="details-amount">${formattedAmount}</span>
                        </div>
                        <div class="details-item">
                            <span class="details-label">${window.i18n ? window.i18n.translate('expenses.paid_by') : 'Paid By'}:</span>
                            <span class="details-value">${this.escapeHtml(expense.paid_by_name || 'Unknown')}</span>
                        </div>
                        <div class="details-item">
                            <span class="details-label">${window.i18n ? window.i18n.translate('common.date') : 'Date'}:</span>
                            <span class="details-value">${formattedDate}</span>
                        </div>
                        ${expense.group_name ? `
                        <div class="details-item">
                            <span class="details-label">${window.i18n ? window.i18n.translate('expenses.group') : 'Group'}:</span>
                            <span class="details-value">${this.escapeHtml(expense.group_name)}</span>
                        </div>
                        ` : ''}
                    </div>
                    ${splitsHtml}
                </div>
            `;
        }

        this.showModal('details-modal');
    }

    // Show group details
    showGroupDetails(group) {
        const modal = document.getElementById('details-modal');
        const titleEl = document.getElementById('details-modal-title');
        const contentEl = document.getElementById('details-modal-content');

        if (titleEl && window.i18n) {
            titleEl.textContent = window.i18n.translate('groups.group_details');
        }

        if (contentEl) {
            const formattedDate = window.i18n ? 
                window.i18n.formatDate(new Date(group.created_at)) :
                new Date(group.created_at).toLocaleDateString();

            let membersHtml = '';
            if (group.members && group.members.length > 0) {
                const membersTitle = window.i18n ? window.i18n.translate('groups.members') : 'Members';
                membersHtml = `
                    <div class="details-section">
                        <h4>${membersTitle}</h4>
                        <div class="splits-list">
                            ${group.members.map(member => `
                                <div class="split-item">
                                    <span class="split-name">${this.escapeHtml(member.name)}</span>
                                    <span class="details-value">${this.escapeHtml(member.email)}</span>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                `;
            }

            contentEl.innerHTML = `
                <div class="details-content">
                    <div class="details-section">
                        <div class="details-item">
                            <span class="details-label">${window.i18n ? window.i18n.translate('groups.name') : 'Name'}:</span>
                            <span class="details-value">${this.escapeHtml(group.name)}</span>
                        </div>
                        ${group.description ? `
                        <div class="details-item">
                            <span class="details-label">${window.i18n ? window.i18n.translate('groups.description') : 'Description'}:</span>
                            <span class="details-value">${this.escapeHtml(group.description)}</span>
                        </div>
                        ` : ''}
                        <div class="details-item">
                            <span class="details-label">${window.i18n ? window.i18n.translate('groups.currency') : 'Currency'}:</span>
                            <span class="details-value">${group.currency}</span>
                        </div>
                        <div class="details-item">
                            <span class="details-label">${window.i18n ? window.i18n.translate('groups.created_by') : 'Created By'}:</span>
                            <span class="details-value">${this.escapeHtml(group.created_by_name || 'Unknown')}</span>
                        </div>
                        <div class="details-item">
                            <span class="details-label">${window.i18n ? window.i18n.translate('groups.created_at') : 'Created'}:</span>
                            <span class="details-value">${formattedDate}</span>
                        </div>
                    </div>
                    ${membersHtml}
                </div>
            `;
        }

        this.showModal('details-modal');
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Create global modal manager instance
window.modalManager = new ModalManager();

// Override native alert and confirm functions
window.customAlert = function(message, title) {
    window.modalManager.showAlert(message, title);
};

window.customConfirm = function(message, callback, title) {
    window.modalManager.showConfirm(message, callback, title);
};

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ModalManager;
}
