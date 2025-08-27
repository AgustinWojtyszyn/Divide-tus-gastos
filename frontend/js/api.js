// API utility functions
class API {
    constructor() {
        this.baseURL = '/api';
        this.defaultHeaders = {
            'Content-Type': 'application/json',
        };
    }

    async request(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        const config = {
            headers: { ...this.defaultHeaders, ...options.headers },
            ...options
        };

        try {
            const response = await fetch(url, config);
            
            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`);
            }

            const contentType = response.headers.get('content-type');
            if (contentType && contentType.includes('application/json')) {
                return await response.json();
            }
            
            return await response.text();
        } catch (error) {
            console.error('API Request failed:', error);
            throw error;
        }
    }

    // GET request
    async get(endpoint, params = {}) {
        const queryString = new URLSearchParams(params).toString();
        const url = queryString ? `${endpoint}?${queryString}` : endpoint;
        return this.request(url, { method: 'GET' });
    }

    // POST request
    async post(endpoint, data = {}) {
        return this.request(endpoint, {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }

    // PUT request
    async put(endpoint, data = {}) {
        return this.request(endpoint, {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    }

    // DELETE request
    async delete(endpoint) {
        return this.request(endpoint, { method: 'DELETE' });
    }

    // Groups API
    async getGroups() {
        return this.get('/groups');
    }

    async getGroup(id) {
        return this.get(`/groups/${id}`);
    }

    async createGroup(groupData) {
        return this.post('/groups', groupData);
    }

    async updateGroup(id, groupData) {
        return this.put(`/groups/${id}`, groupData);
    }

    async deleteGroup(id) {
        return this.delete(`/groups/${id}`);
    }

    async addGroupMember(groupId, userId) {
        return this.post(`/groups/${groupId}/members`, { user_id: userId });
    }

    async removeGroupMember(groupId, userId) {
        return this.delete(`/groups/${groupId}/members/${userId}`);
    }

    // Expenses API
    async getGroupExpenses(groupId) {
        return this.get(`/expenses/group/${groupId}`);
    }

    async getExpense(id) {
        return this.get(`/expenses/${id}`);
    }

    async createExpense(expenseData) {
        return this.post('/expenses', expenseData);
    }

    async updateExpense(id, expenseData) {
        return this.put(`/expenses/${id}`, expenseData);
    }

    async deleteExpense(id) {
        return this.delete(`/expenses/${id}`);
    }

    async getGroupBalance(groupId, currency = 'USD') {
        return this.get(`/expenses/group/${groupId}/balance`, { currency });
    }

    // Users API
    async getUsers() {
        return this.get('/users');
    }

    async getUser(id) {
        return this.get(`/users/${id}`);
    }

    async createUser(userData) {
        return this.post('/users', userData);
    }

    async updateUser(id, userData) {
        return this.put(`/users/${id}`, userData);
    }

    async deleteUser(id) {
        return this.delete(`/users/${id}`);
    }

    async getUserBalance(userId, currency = 'USD') {
        return this.get(`/users/${userId}/balance`, { currency });
    }

    async searchUsers(query) {
        return this.get(`/users/search/${encodeURIComponent(query)}`);
    }

    // Currency API
    async getCurrencies() {
        return this.get('/currencies');
    }

    async convertCurrency(amount, from, to) {
        return this.post('/currencies/convert', { amount, from, to });
    }

    // Health check
    async healthCheck() {
        return this.get('/health');
    }
}

// Create global API instance
window.api = new API();

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = API;
}
