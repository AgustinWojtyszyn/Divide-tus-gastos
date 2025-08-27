const express = require('express');
const router = express.Router();
const db = require('../database/db');

// Get all users
router.get('/', async (req, res) => {
    try {
        const users = await db.query(`
            SELECT id, name, email, created_at
            FROM users
            ORDER BY name ASC
        `);
        res.json(users);
    } catch (error) {
        console.error('Error fetching users:', error);
        res.status(500).json({ error: 'Failed to fetch users' });
    }
});

// Get single user
router.get('/:id', async (req, res) => {
    try {
        const userId = req.params.id;
        
        const user = await db.get(`
            SELECT id, name, email, created_at
            FROM users
            WHERE id = ?
        `, [userId]);

        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        // Get user's groups
        const groups = await db.query(`
            SELECT g.id, g.name, g.description, g.currency, g.created_at,
                   COUNT(gm2.user_id) as member_count
            FROM groups g
            JOIN group_members gm ON g.id = gm.group_id
            LEFT JOIN group_members gm2 ON g.id = gm2.group_id
            WHERE gm.user_id = ?
            GROUP BY g.id
            ORDER BY g.created_at DESC
        `, [userId]);

        // Get user's recent expenses
        const expenses = await db.query(`
            SELECT e.*, g.name as group_name
            FROM expenses e
            JOIN groups g ON e.group_id = g.id
            WHERE e.paid_by = ?
            ORDER BY e.created_at DESC
            LIMIT 10
        `, [userId]);

        res.json({
            ...user,
            groups,
            recent_expenses: expenses
        });
    } catch (error) {
        console.error('Error fetching user:', error);
        res.status(500).json({ error: 'Failed to fetch user' });
    }
});

// Create new user
router.post('/', async (req, res) => {
    try {
        const { name, email } = req.body;

        if (!name || !email) {
            return res.status(400).json({ error: 'Name and email are required' });
        }

        // Check if email already exists
        const existingUser = await db.get('SELECT id FROM users WHERE email = ?', [email]);
        if (existingUser) {
            return res.status(400).json({ error: 'Email already exists' });
        }

        const result = await db.run(`
            INSERT INTO users (name, email)
            VALUES (?, ?)
        `, [name, email]);

        const createdUser = await db.get(`
            SELECT id, name, email, created_at
            FROM users
            WHERE id = ?
        `, [result.id]);

        res.status(201).json(createdUser);
    } catch (error) {
        if (error.message.includes('UNIQUE constraint failed')) {
            return res.status(400).json({ error: 'Email already exists' });
        }
        console.error('Error creating user:', error);
        res.status(500).json({ error: 'Failed to create user' });
    }
});

// Update user
router.put('/:id', async (req, res) => {
    try {
        const userId = req.params.id;
        const { name, email } = req.body;

        if (!name || !email) {
            return res.status(400).json({ error: 'Name and email are required' });
        }

        // Check if email already exists for another user
        const existingUser = await db.get('SELECT id FROM users WHERE email = ? AND id != ?', [email, userId]);
        if (existingUser) {
            return res.status(400).json({ error: 'Email already exists' });
        }

        const result = await db.run(`
            UPDATE users 
            SET name = ?, email = ?
            WHERE id = ?
        `, [name, email, userId]);

        if (result.changes === 0) {
            return res.status(404).json({ error: 'User not found' });
        }

        const updatedUser = await db.get(`
            SELECT id, name, email, created_at
            FROM users
            WHERE id = ?
        `, [userId]);

        res.json(updatedUser);
    } catch (error) {
        if (error.message.includes('UNIQUE constraint failed')) {
            return res.status(400).json({ error: 'Email already exists' });
        }
        console.error('Error updating user:', error);
        res.status(500).json({ error: 'Failed to update user' });
    }
});

// Delete user
router.delete('/:id', async (req, res) => {
    try {
        const userId = req.params.id;

        // Check if user has any groups or expenses
        const groupCount = await db.get('SELECT COUNT(*) as count FROM group_members WHERE user_id = ?', [userId]);
        const expenseCount = await db.get('SELECT COUNT(*) as count FROM expenses WHERE paid_by = ?', [userId]);

        if (groupCount.count > 0 || expenseCount.count > 0) {
            return res.status(400).json({ 
                error: 'Cannot delete user with existing groups or expenses. Please remove from groups first.' 
            });
        }

        const result = await db.run('DELETE FROM users WHERE id = ?', [userId]);

        if (result.changes === 0) {
            return res.status(404).json({ error: 'User not found' });
        }

        res.json({ message: 'User deleted successfully' });
    } catch (error) {
        console.error('Error deleting user:', error);
        res.status(500).json({ error: 'Failed to delete user' });
    }
});

// Search users by name or email
router.get('/search/:query', async (req, res) => {
    try {
        const query = req.params.query;
        const searchTerm = `%${query}%`;

        const users = await db.query(`
            SELECT id, name, email, created_at
            FROM users
            WHERE name LIKE ? OR email LIKE ?
            ORDER BY name ASC
            LIMIT 20
        `, [searchTerm, searchTerm]);

        res.json(users);
    } catch (error) {
        console.error('Error searching users:', error);
        res.status(500).json({ error: 'Failed to search users' });
    }
});

// Get user's balance across all groups
router.get('/:id/balance', async (req, res) => {
    try {
        const userId = req.params.id;
        const { currency = 'USD' } = req.query;

        // Get all expenses where user is involved (either paid or owes)
        const expenses = await db.query(`
            SELECT DISTINCT e.id, e.amount, e.currency, e.paid_by, e.group_id,
                   es.amount as split_amount, g.name as group_name
            FROM expenses e
            JOIN expense_splits es ON e.id = es.expense_id
            JOIN groups g ON e.group_id = g.id
            WHERE e.paid_by = ? OR es.user_id = ?
        `, [userId, userId]);

        let totalPaid = 0;
        let totalOwes = 0;
        const groupBalances = new Map();

        expenses.forEach(expense => {
            if (!groupBalances.has(expense.group_id)) {
                groupBalances.set(expense.group_id, {
                    group_name: expense.group_name,
                    paid: 0,
                    owes: 0,
                    balance: 0
                });
            }

            const groupBalance = groupBalances.get(expense.group_id);

            // If user paid this expense
            if (expense.paid_by == userId) {
                const paidAmount = parseFloat(expense.amount);
                totalPaid += paidAmount;
                groupBalance.paid += paidAmount;
            }

            // If user owes part of this expense
            const owedAmount = parseFloat(expense.split_amount);
            totalOwes += owedAmount;
            groupBalance.owes += owedAmount;

            groupBalances.set(expense.group_id, groupBalance);
        });

        // Calculate net balances for each group
        const groupBalanceArray = Array.from(groupBalances.values()).map(balance => ({
            ...balance,
            balance: Math.round((balance.paid - balance.owes) * 100) / 100,
            paid: Math.round(balance.paid * 100) / 100,
            owes: Math.round(balance.owes * 100) / 100
        }));

        const netBalance = Math.round((totalPaid - totalOwes) * 100) / 100;

        res.json({
            currency,
            total_paid: Math.round(totalPaid * 100) / 100,
            total_owes: Math.round(totalOwes * 100) / 100,
            net_balance: netBalance,
            group_balances: groupBalanceArray
        });
    } catch (error) {
        console.error('Error calculating user balance:', error);
        res.status(500).json({ error: 'Failed to calculate user balance' });
    }
});

module.exports = router;
