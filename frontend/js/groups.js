// Groups management functionality
class GroupsManager {
    constructor() {
        this.groups = [];
        this.users = [];
        this.currentGroup = null;
        this.isEditing = false;
        
        this.init();
    }

    async init() {
        await this.loadUsers();
        this.setupEventListeners();
    }

    async loadUsers() {
        try {
            this.users = await window.api.getUsers();
        } catch (error) {
            console.error('Error loading users:', error);
            this.showError('Failed to load users');
        }
    }

    setupEventListeners() {
        // Create group button
        const createBtn = document.getElementById('create-group-btn');
        if (createBtn) {
            createBtn.addEventListener('click', () => this.showGroupModal());
        }

        // Group form submission
        const groupForm = document.getElementById('group-form');
        if (groupForm) {
            groupForm.addEventListener('submit', (e) => this.handleGroupSubmit(e));
        }

        // Modal close buttons
        const groupModal = document.getElementById('group-modal');
        if (groupModal) {
            const closeButtons = groupModal.querySelectorAll('.modal-close, [data-dismiss="modal"]');
            closeButtons.forEach(btn => {
                btn.addEventListener('click', () => this.hideGroupModal());
            });

            // Close on backdrop click
            groupModal.addEventListener('click', (e) => {
                if (e.target === groupModal) {
                    this.hideGroupModal();
                }
            });
        }

        // Listen for page changes
        window.addEventListener('pageChanged', (e) => {
            if (e.detail.page === 'groups') {
                this.loadGroups();
            }
        });
    }

    async loadGroups() {
        try {
            this.showLoading();
            this.groups = await window.api.getGroups();
            this.renderGroups();
        } catch (error) {
            console.error('Error loading groups:', error);
            this.showError('Failed to load groups');
        } finally {
            this.hideLoading();
        }
    }

    renderGroups() {
        const container = document.getElementById('groups-list');
        if (!container) return;

        if (this.groups.length === 0) {
            container.innerHTML = `
                <div class="text-center">
                    <p class="text-muted" data-i18n="groups.no_groups">No groups found. Create your first group to get started!</p>
                </div>
            `;
            window.i18n.updateUI();
            return;
        }

        container.innerHTML = this.groups.map(group => this.createGroupCard(group)).join('');
        
        // Add event listeners to group cards
        this.setupGroupCardListeners();
        
        // Update translations
        window.i18n.updateUI();
    }

    createGroupCard(group) {
        const createdDate = new Date(group.created_at);
        const formattedDate = window.i18n ? 
            window.i18n.formatDate(createdDate) : 
            createdDate.toLocaleDateString();

        return `
            <div class="card group-card" data-group-id="${group.id}">
                <div class="card-header">
                    <div>
                        <h3 class="card-title">${this.escapeHtml(group.name)}</h3>
                        <p class="card-subtitle">
                            ${group.description ? this.escapeHtml(group.description) : ''}
                        </p>
                    </div>
                    <div class="card-actions">
                        <button class="btn btn-small btn-secondary view-group-btn" 
                                data-group-id="${group.id}" 
                                data-i18n="groups.view_details">View Details</button>
                        <button class="btn btn-small btn-secondary edit-group-btn" 
                                data-group-id="${group.id}" 
                                data-i18n="groups.edit">Edit</button>
                        <button class="btn btn-small btn-danger delete-group-btn" 
                                data-group-id="${group.id}" 
                                data-i18n="groups.delete">Delete</button>
                    </div>
                </div>
                <div class="card-body">
                    <div class="group-info">
                        <div class="info-item">
                            <strong data-i18n="groups.currency">Currency:</strong>
                            <span>${group.currency}</span>
                        </div>
                        <div class="info-item">
                            <strong data-i18n="groups.members">Members:</strong>
                            <span>${group.member_count || 0} <span data-i18n="groups.member_count">members</span></span>
                        </div>
                    </div>
                </div>
                <div class="card-footer">
                    <span>
                        <span data-i18n="groups.created_by">Created by</span> 
                        ${this.escapeHtml(group.created_by_name || 'Unknown')}
                    </span>
                    <span>
                        <span data-i18n="groups.created_at">Created</span> 
                        ${formattedDate}
                    </span>
                </div>
            </div>
        `;
    }

    setupGroupCardListeners() {
        // View group buttons
        document.querySelectorAll('.view-group-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const groupId = e.target.getAttribute('data-group-id');
                this.viewGroup(groupId);
            });
        });

        // Edit group buttons
        document.querySelectorAll('.edit-group-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const groupId = e.target.getAttribute('data-group-id');
                this.editGroup(groupId);
            });
        });

        // Delete group buttons
        document.querySelectorAll('.delete-group-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const groupId = e.target.getAttribute('data-group-id');
                this.deleteGroup(groupId);
            });
        });
    }

    showGroupModal(group = null) {
        const modal = document.getElementById('group-modal');
        const form = document.getElementById('group-form');
        const title = document.getElementById('group-modal-title');
        
        if (!modal || !form || !title) return;

        this.isEditing = !!group;
        this.currentGroup = group;

        // Update modal title
        const titleKey = group ? 'groups.edit_group' : 'groups.create_group';
        title.textContent = window.i18n.translate(titleKey);

        // Reset form
        form.reset();

        // Populate form if editing
        if (group) {
            document.getElementById('group-name').value = group.name || '';
            document.getElementById('group-description').value = group.description || '';
            document.getElementById('group-currency').value = group.currency || 'USD';
        }

        // Load members selector
        this.loadMembersSelector(group);

        // Show modal
        modal.classList.add('show');
        modal.setAttribute('aria-hidden', 'false');
        
        // Focus first input
        setTimeout(() => {
            document.getElementById('group-name').focus();
        }, 100);
    }

    hideGroupModal() {
        const modal = document.getElementById('group-modal');
        if (modal) {
            modal.classList.remove('show');
            modal.setAttribute('aria-hidden', 'true');
        }
        
        this.currentGroup = null;
        this.isEditing = false;
    }

    async loadMembersSelector(group = null) {
        const container = document.getElementById('group-members');
        if (!container) return;

        let groupMembers = [];
        if (group) {
            try {
                const groupDetails = await window.api.getGroup(group.id);
                groupMembers = groupDetails.members || [];
            } catch (error) {
                console.error('Error loading group members:', error);
            }
        }

        const memberIds = new Set(groupMembers.map(m => m.id));

        container.innerHTML = this.users.map(user => `
            <div class="member-option">
                <input type="checkbox" 
                       id="member-${user.id}" 
                       value="${user.id}"
                       ${memberIds.has(user.id) ? 'checked' : ''}>
                <label for="member-${user.id}">
                    ${this.escapeHtml(user.name)} (${this.escapeHtml(user.email)})
                </label>
            </div>
        `).join('');
    }

    async handleGroupSubmit(e) {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        const groupData = {
            name: formData.get('name').trim(),
            description: formData.get('description').trim(),
            currency: formData.get('currency'),
            members: []
        };

        // Get selected members
        const memberCheckboxes = document.querySelectorAll('#group-members input[type="checkbox"]:checked');
        groupData.members = Array.from(memberCheckboxes).map(cb => parseInt(cb.value));

        // Validation
        if (!groupData.name) {
            this.showFieldError('group-name', 'Name is required');
            return;
        }

        if (groupData.members.length === 0) {
            this.showError('Please select at least one member');
            return;
        }

        try {
            this.showLoading();

            let result;
            if (this.isEditing && this.currentGroup) {
                result = await window.api.updateGroup(this.currentGroup.id, groupData);
                this.showSuccess('Group updated successfully');
            } else {
                // Set created_by to first selected member for now
                groupData.created_by = groupData.members[0];
                result = await window.api.createGroup(groupData);
                this.showSuccess('Group created successfully');
            }

            this.hideGroupModal();
            this.loadGroups();
        } catch (error) {
            console.error('Error saving group:', error);
            this.showError(error.message || 'Failed to save group');
        } finally {
            this.hideLoading();
        }
    }

    async viewGroup(groupId) {
        try {
            const group = await window.api.getGroup(groupId);
            // For now, just show an alert with group details
            // In a full implementation, this would navigate to a detailed view
            alert(`Group: ${group.name}\nMembers: ${group.members.length}\nExpenses: ${group.expenses.length}`);
        } catch (error) {
            console.error('Error viewing group:', error);
            this.showError('Failed to load group details');
        }
    }

    async editGroup(groupId) {
        try {
            const group = await window.api.getGroup(groupId);
            this.showGroupModal(group);
        } catch (error) {
            console.error('Error loading group for editing:', error);
            this.showError('Failed to load group details');
        }
    }

    async deleteGroup(groupId) {
        const group = this.groups.find(g => g.id == groupId);
        if (!group) return;

        const confirmMessage = window.i18n.translate('groups.confirm_delete');
        
        // Use custom confirm modal instead of browser confirm
        if (window.modalManager) {
            window.modalManager.showConfirm(confirmMessage, async (confirmed) => {
                if (confirmed) {
                    try {
                        this.showLoading();
                        await window.api.deleteGroup(groupId);
                        this.showSuccess(window.i18n.translate('groups.group_deleted'));
                        this.loadGroups();
                    } catch (error) {
                        console.error('Error deleting group:', error);
                        this.showError(error.message || 'Failed to delete group');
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
                await window.api.deleteGroup(groupId);
                this.showSuccess('Group deleted successfully');
                this.loadGroups();
            } catch (error) {
                console.error('Error deleting group:', error);
                this.showError(error.message || 'Failed to delete group');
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

    // Get groups for other components
    getGroups() {
        return this.groups;
    }

    // Get group by ID
    getGroup(id) {
        return this.groups.find(group => group.id == id);
    }

    // Refresh groups data
    async refresh() {
        await this.loadGroups();
    }
}

// Create global groups manager instance
window.groupsManager = new GroupsManager();

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = GroupsManager;
}
