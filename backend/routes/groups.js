const express = require('express');
const router = express.Router();
const db = require('../database/db');

// Get all groups
router.get('/', async (req, res) => {
    try {
        const groups = await db.query(`
            SELECT g.*, u.name as created_by_name,
                   COUNT(gm.user_id) as member_count
            FROM groups g
            LEFT JOIN users u ON g.created_by = u.id
            LEFT JOIN group_members gm ON g.id = gm.group_id
            GROUP BY g.id
            ORDER BY g.created_at DESC
        `);
        res.json(groups);
    } catch (error) {
        console.error('Error fetching groups:', error);
        res.status(500).json({ error: 'Failed to fetch groups' });
    }
});

// Get single group with members
router.get('/:id', async (req, res) => {
    try {
        const groupId = req.params.id;
        
        // Get group info
        const group = await db.get(`
            SELECT g.*, u.name as created_by_name
            FROM groups g
            LEFT JOIN users u ON g.created_by = u.id
            WHERE g.id = ?
        `, [groupId]);

        if (!group) {
            return res.status(404).json({ error: 'Group not found' });
        }

        // Get group members
        const members = await db.query(`
            SELECT u.id, u.name, u.email, gm.joined_at
            FROM group_members gm
            JOIN users u ON gm.user_id = u.id
            WHERE gm.group_id = ?
            ORDER BY gm.joined_at ASC
        `, [groupId]);

        // Get group expenses
        const expenses = await db.query(`
            SELECT e.*, u.name as paid_by_name
            FROM expenses e
            LEFT JOIN users u ON e.paid_by = u.id
            WHERE e.group_id = ?
            ORDER BY e.created_at DESC
        `, [groupId]);

        res.json({
            ...group,
            members,
            expenses
        });
    } catch (error) {
        console.error('Error fetching group:', error);
        res.status(500).json({ error: 'Failed to fetch group' });
    }
});

// Create new group
router.post('/', async (req, res) => {
    try {
        const { name, description, currency, created_by, members } = req.body;

        if (!name || !created_by) {
            return res.status(400).json({ error: 'Name and created_by are required' });
        }

        // Create group
        const result = await db.run(`
            INSERT INTO groups (name, description, currency, created_by)
            VALUES (?, ?, ?, ?)
        `, [name, description || '', currency || 'USD', created_by]);

        const groupId = result.id;

        // Add creator as member
        await db.run(`
            INSERT INTO group_members (group_id, user_id)
            VALUES (?, ?)
        `, [groupId, created_by]);

        // Add other members if provided
        if (members && Array.isArray(members)) {
            for (const memberId of members) {
                if (memberId !== created_by) {
                    try {
                        await db.run(`
                            INSERT INTO group_members (group_id, user_id)
                            VALUES (?, ?)
                        `, [groupId, memberId]);
                    } catch (error) {
                        // Ignore duplicate member errors
                        console.warn('Member already exists or invalid:', memberId);
                    }
                }
            }
        }

        // Return created group
        const createdGroup = await db.get(`
            SELECT g.*, u.name as created_by_name
            FROM groups g
            LEFT JOIN users u ON g.created_by = u.id
            WHERE g.id = ?
        `, [groupId]);

        res.status(201).json(createdGroup);
    } catch (error) {
        console.error('Error creating group:', error);
        res.status(500).json({ error: 'Failed to create group' });
    }
});

// Update group
router.put('/:id', async (req, res) => {
    try {
        const groupId = req.params.id;
        const { name, description, currency } = req.body;

        if (!name) {
            return res.status(400).json({ error: 'Name is required' });
        }

        await db.run(`
            UPDATE groups 
            SET name = ?, description = ?, currency = ?
            WHERE id = ?
        `, [name, description || '', currency || 'USD', groupId]);

        // Return updated group
        const updatedGroup = await db.get(`
            SELECT g.*, u.name as created_by_name
            FROM groups g
            LEFT JOIN users u ON g.created_by = u.id
            WHERE g.id = ?
        `, [groupId]);

        if (!updatedGroup) {
            return res.status(404).json({ error: 'Group not found' });
        }

        res.json(updatedGroup);
    } catch (error) {
        console.error('Error updating group:', error);
        res.status(500).json({ error: 'Failed to update group' });
    }
});

// Delete group
router.delete('/:id', async (req, res) => {
    try {
        const groupId = req.params.id;

        const result = await db.run('DELETE FROM groups WHERE id = ?', [groupId]);

        if (result.changes === 0) {
            return res.status(404).json({ error: 'Group not found' });
        }

        res.json({ message: 'Group deleted successfully' });
    } catch (error) {
        console.error('Error deleting group:', error);
        res.status(500).json({ error: 'Failed to delete group' });
    }
});

// Add member to group
router.post('/:id/members', async (req, res) => {
    try {
        const groupId = req.params.id;
        const { user_id } = req.body;

        if (!user_id) {
            return res.status(400).json({ error: 'user_id is required' });
        }

        await db.run(`
            INSERT INTO group_members (group_id, user_id)
            VALUES (?, ?)
        `, [groupId, user_id]);

        res.status(201).json({ message: 'Member added successfully' });
    } catch (error) {
        if (error.message.includes('UNIQUE constraint failed')) {
            return res.status(400).json({ error: 'User is already a member of this group' });
        }
        console.error('Error adding member:', error);
        res.status(500).json({ error: 'Failed to add member' });
    }
});

// Remove member from group
router.delete('/:id/members/:userId', async (req, res) => {
    try {
        const groupId = req.params.id;
        const userId = req.params.userId;

        const result = await db.run(`
            DELETE FROM group_members 
            WHERE group_id = ? AND user_id = ?
        `, [groupId, userId]);

        if (result.changes === 0) {
            return res.status(404).json({ error: 'Member not found in group' });
        }

        res.json({ message: 'Member removed successfully' });
    } catch (error) {
        console.error('Error removing member:', error);
        res.status(500).json({ error: 'Failed to remove member' });
    }
});

module.exports = router;
