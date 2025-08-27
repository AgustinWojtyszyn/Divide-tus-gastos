// Expenses management functionality
class ExpensesManager {
    constructor() {
        this.expenses = [];
        this.groups = [];
        this.users = [];
        this.currentExpense = null;
        this.isEditing = false;
        this.selectedGroupId = null;
        
        this.init();
    }

    async init() {
        await this.loadInitialData();
        this.setupEventListeners();
    }

    async loadInitialData() {
        try {
            [this.groups, this.users] = await Promise.all([
                window.api.getGroups(),
                window.api.getUsers()
            ]);
        } catch (error) {
            console.error('Error loading initial data:', error);
            this.showError('Failed to load initial data');
        }
    }

    setupEventListeners() {
        // Create expense button
        const createBtn = document.getElementById('create-expense-btn');
        if (createBtn) {
            createBtn.addEventListener('click', () => this.showExpenseModal());
        }

        // Expense form submission
        const expenseForm = document.getElementById('expense-form');
        if (expenseForm) {
            expenseForm.addEventListener('submit', (e) => this.handleExpenseSubmit(e));
        }

        // Group filter
        const groupFilter = document.getElementById('group-filter');
        if (groupFilter) {
            groupFilter.addEventListener('change', (e) => {
                this.selectedGroupId = e.target.value || null;
                this.loadExpenses();
            });
        }

        // Group selection in expense form
        const expenseGroupSelect = document.getElementById('expense-group');
        if (expenseGroupSelect) {
            expenseGroupSelect.addEventListener('change', (e) => {
                this.loadGroupMembers(e.target.value);
            });
        }

        // Modal close buttons
        const expenseModal = document.getElementById('expense-modal');
        if (expenseModal) {
            const closeButtons = expenseModal.querySelectorAll('.modal-close, [data-dismiss="modal"]');
            closeButtons.forEach(btn => {
                btn.addEventListener('click', () => this.hideExpenseModal());
            });

            // Close on backdrop click
            expenseModal.addEventListener('click', (e) => {
                if (e.target === expenseModal) {
                    this.hideExpenseModal();
                }
            });
        }

        // Listen for page changes
        window.addEventListener('pageChanged', (e) => {
            if (e.detail.page === 'expenses') {
                this.loadExpenses();
                this.populateGroupFilter();
                this.populateGroupSelect();
            }
        });

        // Listen for currency changes
        window.addEventListener('currencyChanged', () => {
            this.renderExpenses();
        });
    }

    async loadExpenses() {
        try {
            this.showLoading();
            
            if (this.selectedGroupId) {
                this.expenses = await window.api.getGroupExpenses(this.selectedGroupId);
            } else {
                // Load expenses from all groups
                const allExpenses = [];
                for (const group of this.groups) {
                    try {
                        const groupExpenses = await window.api.getGroupExpenses(group.id);
                        allExpenses.push(...groupExpenses.map(expense => ({
                            ...expense,
                            group_name: group.name
                        })));
                    } catch (error) {
                        console.warn(`Failed to load expenses for group ${group.id}:`, error);
                    }
                }
                this.expenses = allExpenses.sort((a, b) => 
                    new Date(b.created_at) - new Date(a.created_at)
                );
            }
            
            this.renderExpenses();
        } catch (error) {
            console.error('Error loading expenses:', error);
            this.showError('Failed to load expenses');
        } finally {
            this.hideLoading();
        }
    }

    renderExpenses() {
        const container = document.getElementById('expenses-list');
        if (!container) return;

        if (this.expenses.length === 0) {
            container.innerHTML = `
                <div class="text-center">
                    <p class="text-muted" data-i18n="expenses.no_expenses">No expenses found. Add your first expense to get started!</p>
                </div>
            `;
            window.i18n.updateUI();
            return;
        }

        container.innerHTML = this.expenses.map(expense => this.createExpenseCard(expense)).join('');
        
        // Add event listeners to expense cards
        this.setupExpenseCardListeners();
        
        // Update translations
        window.i18n.updateUI();
    }

    createExpenseCard(expense) {
        const createdDate = new Date(expense.created_at);
        const formattedDate = window.i18n ? 
            window.i18n.formatDate(createdDate) : 
            createdDate.toLocaleDateString();

        const formattedAmount = window.currencyManager ? 
            window.currencyManager.formatAmount(expense.amount, expense.currency) :
            `${expense.currency} ${expense.amount}`;

        const splitCount = expense.splits ? expense.splits.length : 0;
        const splitText = window.i18n ? 
            window.i18n.translate('expenses.split_between', { count: splitCount }) :
            `Split between ${splitCount} members`;

        return `
            <div class="card expense-card" data-expense-id="${expense.id}">
                <div class="card-header">
                    <div>
                        <h3 class="card-title">${this.escapeHtml(expense.description)}</h3>
                        <p class="card-subtitle">
                            ${expense.group_name ? this.escapeHtml(expense.group_name) : ''}
                        </p>
                    </div>
                    <div class="card-actions">
                        <button class="btn btn-small btn-secondary view-splits-btn" 
                                data-expense-id="${expense.id}" 
                                data-i18n="expenses.view_splits">View Splits</button>
                        <button class="btn btn-small btn-secondary edit-expense-btn" 
                                data-expense-id="${expense.id}" 
                                data-i18n="expenses.edit">Edit</button>
                        <button class="btn btn-small btn-danger delete-expense-btn" 
                                data-expense-id="${expense.id}" 
                                data-i18n="expenses.delete">Delete</button>
                    </div>
                </div>
                <div class="card-body">
                    <div class="expense-info">
                        <div class="info-item">
                            <strong data-i18n="expenses.total_amount">Total Amount:</strong>
                            <span class="amount">${formattedAmount}</span>
                        </div>
                        <div class="info-item">
                            <strong data-i18n="expenses.paid_by">Paid By:</strong>
                            <span>${this.escapeHtml(expense.paid_by_name || 'Unknown')}</span>
                        </div>
                        <div class="info-item">
                            <strong data-i18n="expenses.split_equally">Split:</strong>
                            <span>${splitText}</span>
                        </div>
                    </div>
                    ${this.renderExpenseSplits(expense)}
                </div>
                <div class="card-footer">
                    <span>${formattedDate}</span>
                    <span class="text-primary">${formattedAmount}</span>
                </div>
            </div>
        `;
    }

    renderExpenseSplits(expense) {
        if (!expense.splits || expense.splits.length === 0) {
            return '';
        }

        const splitsHtml = expense.splits.map(split => {
            const splitAmount = window.currencyManager ? 
                window.currencyManager.formatAmount(split.amount, expense.currency) :
                `${expense.currency} ${split.amount}`;

            return `
                <div class="split-item">
                    <span>${this.escapeHtml(split.user_name)}</span>
                    <span>${splitAmount}</span>
                </div>
            `;
        }).join('');

        return `
            <div class="expense-splits">
                <h4 data-i18n="expenses.split_details">Split Details:</h4>
                <div class="splits-list">
                    ${splitsHtml}
                </div>
            </div>
        `;
    }

    setupExpenseCardListeners() {
        // View splits buttons
        document.querySelectorAll('.view-splits-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const expenseId = e.target.getAttribute('data-expense-id');
                this.viewExpenseSplits(expenseId);
            });
        });

        // Edit expense buttons
        document.querySelectorAll('.edit-expense-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const expenseId = e.target.getAttribute('data-expense-id');
                this.editExpense(expenseId);
            });
        });

        // Delete expense buttons
        document.querySelectorAll('.delete-expense-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const expenseId = e.target.getAttribute('data-expense-id');
                this.deleteExpense(expenseId);
            });
        });
    }

    populateGroupFilter() {
        const filter = document.getElementById('group-filter');
        if (!filter) return;

        // Clear existing options except "All Groups"
        filter.innerHTML = `<option value="" data-i18n="expenses.all_groups">All Groups</option>`;

        // Add group options
        this.groups.forEach(group => {
            const option = document.createElement('option');
            option.value = group.id;
            option.textContent = group.name;
            filter.appendChild(option);
        });

        // Update translations
        window.i18n.updateUI();
    }

    populateGroupSelect() {
        const select = document.getElementById('expense-group');
        if (!select) return;

        // Clear existing options
        select.innerHTML = `<option value="" data-i18n="expenses.select_group">Select a group</option>`;

        // Add group options
        this.groups.forEach(group => {
            const option = document.createElement('option');
            option.value = group.id;
            option.textContent = group.name;
            select.appendChild(option);
        });

        // Update translations
        window.i18n.updateUI();
    }

    async loadGroupMembers(groupId) {
        const paidBySelect = document.getElementById('expense-paid-by');
        if (!paidBySelect || !groupId) {
            if (paidBySelect) {
                paidBySelect.innerHTML = `<option value="" data-i18n="expenses.select_member">Select a member</option>`;
            }
            return;
        }

        try {
            const group = await window.api.getGroup(groupId);
            const members = group.members || [];

            paidBySelect.innerHTML = `<option value="" data-i18n="expenses.select_member">Select a member</option>`;

            members.forEach(member => {
                const option = document.createElement('option');
                option.value = member.id;
                option.textContent = member.name;
                paidBySelect.appendChild(option);
            });

            // Update translations
            window.i18n.updateUI();
        } catch (error) {
            console.error('Error loading group members:', error);
        }
    }

    showExpenseModal(expense = null) {
        const modal = document.getElementById('expense-modal');
        const form = document.getElementById('expense-form');
        const title = document.getElementById('expense-modal-title');
        
        if (!modal || !form || !title) return;

        this.isEditing = !!expense;
        this.currentExpense = expense;

        // Update modal title
        const titleKey = expense ? 'expenses.edit_expense' : 'expenses.add_expense';
        title.textContent = window.i18n.translate(titleKey);

        // Reset form
        form.reset();
        this.clearFieldErrors();

        // Populate form if editing
        if (expense) {
            document.getElementById('expense-group').value = expense.group_id || '';
            document.getElementById('expense-description').value = expense.description || '';
            document.getElementById('expense-amount').value = expense.amount || '';
            document.getElementById('expense-currency').value = expense.currency || 'USD';
            
            // Load group members and set paid_by
            if (expense.group_id) {
                this.loadGroupMembers(expense.group_id).then(() => {
                    document.getElementById('expense-paid-by').value = expense.paid_by || '';
                });
            }
        }

        // Show modal
        modal.classList.add('show');
        modal.setAttribute('aria-hidden', 'false');
        
        // Focus first input
        setTimeout(() => {
            document.getElementById('expense-group').focus();
        }, 100);
    }

    hideExpenseModal() {
        const modal = document.getElementById('expense-modal');
        if (modal) {
            modal.classList.remove('show');
            modal.setAttribute('aria-hidden', 'true');
        }
        
        this.currentExpense = null;
        this.isEditing = false;
    }

    async handleExpenseSubmit(e) {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        const expenseData = {
            group_id: parseInt(formData.get('group_id')),
            description: formData.get('description').trim(),
            amount: parseFloat(formData.get('amount')),
            currency: formData.get('currency'),
            paid_by: parseInt(formData.get('paid_by'))
        };

        // Validation
        if (!expenseData.group_id) {
            this.showFieldError('expense-group', 'Please select a group');
            return;
        }

        if (!expenseData.description) {
            this.showFieldError('expense-description', 'Description is required');
            return;
        }

        if (!expenseData.amount || expenseData.amount <= 0) {
            this.showFieldError('expense-amount', 'Please enter a valid amount');
            return;
        }

        if (!expenseData.paid_by) {
            this.showFieldError('expense-paid-by', 'Please select who paid');
            return;
        }

        try {
            this.showLoading();

            let result;
            if (this.isEditing && this.currentExpense) {
                result = await window.api.updateExpense(this.currentExpense.id, expenseData);
                this.showSuccess('Expense updated successfully');
            } else {
                result = await window.api.createExpense(expenseData);
                this.showSuccess('Expense created successfully');
            }

            this.hideExpenseModal();
            this.loadExpenses();
        } catch (error) {
            console.error('Error saving expense:', error);
            this.showError(error.message || 'Failed to save expense');
        } finally {
            this.hideLoading();
        }
    }

    async viewExpenseSplits(expenseId) {
        try {
            const expense = await window.api.getExpense(expenseId);
            
            // Use custom modal instead of alert
            if (window.modalManager) {
                window.modalManager.showExpenseDetails(expense);
            } else {
                // Fallback to alert if modal manager not available
                let splitsInfo = `Expense: ${expense.description}\n`;
                splitsInfo += `Total: ${expense.amount} ${expense.currency}\n\n`;
                splitsInfo += 'Split Details:\n';
                
                if (expense.splits && expense.splits.length > 0) {
                    expense.splits.forEach(split => {
                        splitsInfo += `${split.user_name}: ${split.amount} ${expense.currency}\n`;
                    });
                }
                
                alert(splitsInfo);
            }
        } catch (error) {
            console.error('Error viewing expense splits:', error);
            this.showError('Failed to load expense details');
        }
    }

    async editExpense(expenseId) {
        try {
            const expense = await window.api.getExpense(expenseId);
            this.showExpenseModal(expense);
        } catch (error) {
            console.error('Error loading expense for editing:', error);
            this.showError('Failed to load expense details');
        }
    }

    async deleteExpense(expenseId) {
        const expense = this.expenses.find(e => e.id == expenseId);
        if (!expense) return;

        const confirmMessage = window.i18n.translate('expenses.confirm_delete');
        
        // Use custom confirm modal instead of browser confirm
        if (window.modalManager) {
            window.modalManager.showConfirm(confirmMessage, async (confirmed) => {
                if (confirmed) {
                    try {
                        this.showLoading();
                        await window.api.deleteExpense(expenseId);
                        this.showSuccess(window.i18n.translate('expenses.expense_deleted'));
                        this.loadExpenses();
                    } catch (error) {
                        console.error('Error deleting expense:', error);
                        this.showError(error.message || 'Failed to delete expense');
                    } finally {
                        this.hideLoading();
                    }
                }
            });
        } else {
            // Fallback to browser confirm
            if (!confirm(confirmMessage)) return;

            try {
                this.showLoading();
                await window.api.deleteExpense(expenseId);
                this.showSuccess('Expense deleted successfully');
                this.loadExpenses();
            } catch (error) {
                console.error('Error deleting expense:', error);
                this.showError(error.message || 'Failed to delete expense');
            } finally {
                this.hideLoading();
            }
        }
    }

    showFieldError(fieldId, message) {
        const field = document.getElementById(fieldId);
        const errorElement = document.getElementById(`${fieldId}-error`);
        
        if (field) {
            field.classList.add('error');
        }
        
        if (errorElement) {
            errorElement.textContent = message;
            errorElement.classList.add('show');
        }
    }

    clearFieldErrors() {
        document.querySelectorAll('.field-error').forEach(el => {
            el.classList.remove('show');
        });
        
        document.querySelectorAll('.form-group input, .form-group select, .form-group textarea').forEach(el => {
            el.classList.remove('error');
        });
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
            
            // Auto-hide after 5 seconds
            setTimeout(() => {
                errorElement.classList.add('hidden');
            }, 5000);
        }
    }

    showSuccess(message) {
        const successElement = document.getElementById('success-message');
        if (successElement) {
            successElement.querySelector('.success-text').textContent = message;
            successElement.classList.remove('hidden');
            
            // Auto-hide after 3 seconds
            setTimeout(() => {
                successElement.classList.add('hidden');
            }, 3000);
        }
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // Get expenses for other components
    getExpenses() {
        return this.expenses;
    }

    // Get expense by ID
    getExpense(id) {
        return this.expenses.find(expense => expense.id == id);
    }

    // Refresh expenses data
    async refresh() {
        await this.loadExpenses();
    }
}

// Create global expenses manager instance
window.expensesManager = new ExpensesManager();

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ExpensesManager;
}
