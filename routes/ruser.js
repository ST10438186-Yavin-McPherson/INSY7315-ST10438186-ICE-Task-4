const express = require('express');
const User = require('../models/User');
const { verifyToken, isAdmin } = require('../middleware/auth');

const router = express.Router();

// GET /api/users/me - Get logged-in user's profile
router.get('/me', verifyToken, async (req, res) => {
    try {

        // Find user by the ID embedded in the JWT. Exclude the password field to avoid sending it back in the response.
        const user = await User.findById(req.user.id).select('-password');
        if (!user) return res.status(404).json({ message: "User not found." });
        
        res.status(200).json(user);
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
});

// PUT /api/users/me - Update logged-in user's profile
router.put('/me', verifyToken, async (req, res) => {
    try {
        const { username, email } = req.body;
        
        const updatedUser = await User.findByIdAndUpdate(
            req.user.id,
            { username, email: email.toLowerCase() },
            { new: true, runValidators: true }
        ).select('-password');

        res.status(200).json(updatedUser);
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
});

// GET /api/users - Return all registered users (Admin only)
router.get('/', verifyToken, isAdmin, async (req, res) => {
    try {
        const users = await User.find().select('-password');
        res.status(200).json(users);
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
});

// DELETE /api/users/:userId - Delete a specific user account (Admin only)
router.delete('/:userId', verifyToken, isAdmin, async (req, res) => {
    try {
        await User.findByIdAndDelete(req.params.userId);
        res.status(200).json({ message: "User deleted successfully." });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
});

// PUT /api/users/:userId/promote - Change user role to admin (Admin only)
router.put('/:userId/promote', verifyToken, isAdmin, async (req, res) => {
    try {
        const user = await User.findByIdAndUpdate(req.params.userId, { role: 'admin' }, { new: true }).select('-password');
        res.status(200).json({ message: "User promoted to admin.", user });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
});

// PUT /api/users/:userId/demote - Change admin role to user (Admin only)
router.put('/:userId/demote', verifyToken, isAdmin, async (req, res) => {
    try {
        const user = await User.findByIdAndUpdate(req.params.userId, { role: 'user' }, { new: true }).select('-password');
        res.status(200).json({ message: "Admin demoted to user.", user });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
});

module.exports = router;