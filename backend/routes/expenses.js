const express = require('express');
const router = express.Router();
const db = require('../database/db');
const currencyConverter = require('../utils/currency');

// Get all expenses for a group
router.get('/group/:groupId', async (req, res) => {
    try {
        const groupId = req.params.groupId;
        
        const expenses = await db.query(`
            SELECT e.*, u.name as paid_by_name
            FROM expenses e
            LEFT JOIN users u ON e.paid_by = u.id
            WHERE e.group_id = ?
            ORDER BY e.created_at DESC
        `, [groupId]);

        // Get splits for each expense
        for (let expense of expenses) {
            const splits = await db.query(`
                SELECT es.*, u.name as user_name
                FROM expense_splits es
                JOIN users u ON es.user_id = u.id
                WHERE es.expense_id = ?
            `, [expense.id]);
            expense.splits = splits;
        }

        res.json(expenses);
    } catch (error) {
        console.error('Error fetching expenses:', error);
        res.status(500).json({ error: 'Failed to fetch expenses' });
    }
});

// Get single expense
router.get('/:id', async (req, res) => {
    try {
        const expenseId = req.params.id;
        
        const expense = await db.get(`
            SELECT e.*, u.name as paid_by_name, g.name as group_name
            FROM expenses e
            LEFT JOIN users u ON e.paid_by = u.id
            LEFT JOIN groups g ON e.group_id = g.id
            WHERE e.id = ?
        `, [expenseId]);

        if (!expense) {
            return res.status(404).json({ error: 'Expense not found' });
        }

        // Get splits
        const splits = await db.query(`
            SELECT es.*, u.name as user_name
            FROM expense_splits es
            JOIN users u ON es.user_id = u.id
            WHERE es.expense_id = ?
        `, [expenseId]);

        expense.splits = splits;
        res.json(expense);
    } catch (error) {
        console.error('Error fetching expense:', error);
        res.status(500).json({ error: 'Failed to fetch expense' });
    }
});

// Create new expense
router.post('/', async (req, res) => {
    try {
        const { group_id, description, amount, currency, paid_by, split_type = 'equal' } = req.body;

        if (!group_id || !description || !amount || !currency || !paid_by) {
            return res.status(400).json({ 
                error: 'group_id, description, amount, currency, and paid_by are required' 
            });
        }

        // Get group members
        const members = await db.query(`
            SELECT user_id FROM group_members WHERE group_id = ?
        `, [group_id]);

        if (members.length === 0) {
            return res.status(400).json({ error: 'Group has no members' });
        }

        // Create expense
        const expenseResult = await db.run(`
            INSERT INTO expenses (group_id, description, amount, currency, paid_by)
            VALUES (?, ?, ?, ?, ?)
        `, [group_id, description, amount, currency, paid_by]);

        const expenseId = expenseResult.id;

        // Calculate splits (equal split for now)
        const splitAmount = Math.round((amount / members.length) * 100) / 100;
        let remainingAmount = amount;

        // Create splits for each member
        for (let i = 0; i < members.length; i++) {
            const member = members[i];
            let memberSplit = splitAmount;

            // Handle rounding - give remaining cents to last member
            if (i === members.length - 1) {
                memberSplit = remainingAmount;
            } else {
                remainingAmount -= splitAmount;
            }

            await db.run(`
                INSERT INTO expense_splits (expense_id, user_id, amount)
                VALUES (?, ?, ?)
            `, [expenseId, member.user_id, memberSplit]);
        }

        // Return created expense with splits
        const createdExpense = await db.get(`
            SELECT e.*, u.name as paid_by_name, g.name as group_name
            FROM expenses e
            LEFT JOIN users u ON e.paid_by = u.id
            LEFT JOIN groups g ON e.group_id = g.id
            WHERE e.id = ?
        `, [expenseId]);

        const splits = await db.query(`
            SELECT es.*, u.name as user_name
            FROM expense_splits es
            JOIN users u ON es.user_id = u.id
            WHERE es.expense_id = ?
        `, [expenseId]);

        createdExpense.splits = splits;
        res.status(201).json(createdExpense);
    } catch (error) {
        console.error('Error creating expense:', error);
        res.status(500).json({ error: 'Failed to create expense' });
    }
});

// Update expense
router.put('/:id', async (req, res) => {
    try {
        const expenseId = req.params.id;
        const { description, amount, currency } = req.body;

        if (!description || !amount || !currency) {
            return res.status(400).json({ 
                error: 'description, amount, and currency are required' 
            });
        }

        // Get current expense to get group_id
        const currentExpense = await db.get('SELECT group_id FROM expenses WHERE id = ?', [expenseId]);
        if (!currentExpense) {
            return res.status(404).json({ error: 'Expense not found' });
        }

        // Update expense
        await db.run(`
            UPDATE expenses 
            SET description = ?, amount = ?, currency = ?
            WHERE id = ?
        `, [description, amount, currency, expenseId]);

        // Recalculate splits
        const members = await db.query(`
            SELECT user_id FROM group_members WHERE group_id = ?
        `, [currentExpense.group_id]);

        // Delete existing splits
        await db.run('DELETE FROM expense_splits WHERE expense_id = ?', [expenseId]);

        // Create new splits
        const splitAmount = Math.round((amount / members.length) * 100) / 100;
        let remainingAmount = amount;

        for (let i = 0; i < members.length; i++) {
            const member = members[i];
            let memberSplit = splitAmount;

            if (i === members.length - 1) {
                memberSplit = remainingAmount;
            } else {
                remainingAmount -= splitAmount;
            }

            await db.run(`
                INSERT INTO expense_splits (expense_id, user_id, amount)
                VALUES (?, ?, ?)
            `, [expenseId, member.user_id, memberSplit]);
        }

        // Return updated expense
        const updatedExpense = await db.get(`
            SELECT e.*, u.name as paid_by_name, g.name as group_name
            FROM expenses e
            LEFT JOIN users u ON e.paid_by = u.id
            LEFT JOIN groups g ON e.group_id = g.id
            WHERE e.id = ?
        `, [expenseId]);

        const splits = await db.query(`
            SELECT es.*, u.name as user_name
            FROM expense_splits es
            JOIN users u ON es.user_id = u.id
            WHERE es.expense_id = ?
        `, [expenseId]);

        updatedExpense.splits = splits;
        res.json(updatedExpense);
    } catch (error) {
        console.error('Error updating expense:', error);
        res.status(500).json({ error: 'Failed to update expense' });
    }
});

// Delete expense
router.delete('/:id', async (req, res) => {
    try {
        const expenseId = req.params.id;

        const result = await db.run('DELETE FROM expenses WHERE id = ?', [expenseId]);

        if (result.changes === 0) {
            return res.status(404).json({ error: 'Expense not found' });
        }

        res.json({ message: 'Expense deleted successfully' });
    } catch (error) {
        console.error('Error deleting expense:', error);
        res.status(500).json({ error: 'Failed to delete expense' });
    }
});

// Get balance summary for a group
router.get('/group/:groupId/balance', async (req, res) => {
    try {
        const groupId = req.params.groupId;
        const { currency = 'USD' } = req.query;

        // Get all expenses and splits for the group
        const expenses = await db.query(`
            SELECT e.*, es.user_id, es.amount as split_amount
            FROM expenses e
            JOIN expense_splits es ON e.id = es.expense_id
            WHERE e.group_id = ?
        `, [groupId]);

        // Calculate balances
        const balances = new Map();
        const members = await db.query(`
            SELECT u.id, u.name FROM users u
            JOIN group_members gm ON u.id = gm.user_id
            WHERE gm.group_id = ?
        `, [groupId]);

        // Initialize balances
        members.forEach(member => {
            balances.set(member.id, {
                id: member.id,
                name: member.name,
                paid: 0,
                owes: 0,
                balance: 0
            });
        });

        // Calculate paid amounts and owed amounts
        expenses.forEach(expense => {
            const paidAmount = currencyConverter.convert(expense.amount, expense.currency, currency);
            const splitAmount = currencyConverter.convert(expense.split_amount, expense.currency, currency);

            // Add to paid amount for the person who paid
            if (balances.has(expense.paid_by)) {
                const paidBalance = balances.get(expense.paid_by);
                paidBalance.paid += paidAmount;
                balances.set(expense.paid_by, paidBalance);
            }

            // Add to owed amount for the person who owes
            if (balances.has(expense.user_id)) {
                const owedBalance = balances.get(expense.user_id);
                owedBalance.owes += splitAmount;
                balances.set(expense.user_id, owedBalance);
            }
        });

        // Calculate net balances
        const balanceArray = Array.from(balances.values()).map(balance => ({
            ...balance,
            balance: Math.round((balance.paid - balance.owes) * 100) / 100,
            paid: Math.round(balance.paid * 100) / 100,
            owes: Math.round(balance.owes * 100) / 100
        }));

        res.json({
            currency,
            balances: balanceArray
        });
    } catch (error) {
        console.error('Error calculating balance:', error);
        res.status(500).json({ error: 'Failed to calculate balance' });
    }
});

module.exports = router;
