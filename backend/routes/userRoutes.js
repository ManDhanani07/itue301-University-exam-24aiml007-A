const express = require('express');
const Customer = require('../models/Customer');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');

const router = express.Router();

// GET /api/v1/users - Admin fetches all users (password hashes excluded)
router.get('/', authGuard, authorize('admin'), async (req, res, next) => {
  try {
    const users = await Customer.find().select('-password').sort({ createdAt: -1 });
    return res.status(200).json({
      success: true,
      users,
    });
  } catch (error) {
    next(error);
  }
});

// PATCH /api/v1/users/:id/role - Admin updates a user's role between customer and agent
router.patch('/:id/role', authGuard, authorize('admin'), async (req, res, next) => {
  try {
    const { role } = req.body || {};

    if (!['customer', 'agent'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Role must be customer or agent',
      });
    }

    // Block admin from modifying their own role
    if (req.params.id === req.user.id) {
      return res.status(400).json({
        success: false,
        message: 'You cannot change your own role',
      });
    }

    const user = await Customer.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    // Block changing another admin's role
    if (user.role === 'admin') {
      return res.status(400).json({
        success: false,
        message: 'Cannot change an admin user role',
      });
    }

    user.role = role;
    await user.save();

    return res.status(200).json({
      success: true,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
