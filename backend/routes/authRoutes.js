const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const Customer = require('../models/Customer');

const router = express.Router();

// POST /api/v1/auth/register - Register a new customer (role is always 'customer')
router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body || {};

    if (password !== undefined && typeof password !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Password must be a string',
      });
    }

    const cleanPassword =
      typeof password === 'string' && password.trim() !== '' ? password : undefined;

    // Force role to 'customer' and ignore any role sent by the client
    const customer = new Customer({
      name,
      email,
      password: cleanPassword,
      phone,
      role: 'customer',
    });

    // Validate fields with Mongoose before hashing the password
    await customer.validate();

    // Hash password with bcrypt before saving
    customer.password = await bcrypt.hash(cleanPassword, 10);
    await customer.save();

    // Never return the password hash in the response
    return res.status(201).json({
      success: true,
      customer: {
        _id: customer._id,
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
        role: customer.role,
        createdAt: customer.createdAt,
        updatedAt: customer.updatedAt,
      },
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/v1/auth/login - Authenticate user and return a 1-hour JWT
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body || {};

    if (!email || !password || typeof password !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required',
      });
    }

    // Explicitly include password because schema sets select: false
    const customer = await Customer.findOne({
      email: String(email).toLowerCase().trim(),
    }).select('+password');

    if (!customer) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    const isMatch = await bcrypt.compare(password, customer.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    const token = jwt.sign(
      { id: customer._id.toString(), role: customer.role },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    // Never return the password hash in the response
    return res.status(200).json({
      success: true,
      token,
      customer: {
        _id: customer._id,
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
        role: customer.role,
      },
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
