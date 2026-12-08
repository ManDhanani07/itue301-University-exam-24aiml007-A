const express = require('express');
const Customer = require('../models/Customer');
const Hub = require('../models/Hub');
const Parcel = require('../models/Parcel');
const parcelEvents = require('../events/parcelEvents');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateParcel = require('../middleware/validateParcel');

const router = express.Router();

// Allowed forward progression for parcel delivery status
const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

// POST /api/v1/parcels - Customer books a new parcel
router.post('/', authGuard, authorize('customer'), validateParcel, async (req, res, next) => {
  try {
    const { originHubId, destinationCity, weightKg, serviceType } = req.body;

    // Ensure origin hub exists and is currently operational
    const hub = await Hub.findById(originHubId);
    if (!hub || !hub.isOperational) {
      return res.status(400).json({
        success: false,
        message: 'Origin hub is missing or not operational',
      });
    }

    // Compute charge strictly on the server (ignore any client-sent charge)
    const weight = Number(weightKg);
    const chosenService = serviceType || 'standard';
    let charge = 50 + 20 * weight;
    if (chosenService === 'express') {
      charge = charge * 1.5;
    }
    charge = Math.round(charge);

    // Generate unique trackingId: 'SP' + timestamp + 4 random digits
    const randomDigits = Math.floor(1000 + Math.random() * 9000);
    const trackingId = `SP${Date.now()}${randomDigits}`;

    const parcel = await Parcel.create({
      trackingId,
      customerId: req.user.id,
      originHubId: hub._id,
      destinationCity: destinationCity.trim(),
      weightKg: weight,
      serviceType: chosenService,
      charge,
      status: 'booked',
    });

    // Look up customer email and emit event without blocking the 201 response
    const customer = await Customer.findById(req.user.id).select('email');
    parcelEvents.emit('parcel-booked', {
      trackingId: parcel.trackingId,
      destinationCity: parcel.destinationCity,
      email: customer ? customer.email : 'unknown',
    });

    return res.status(201).json({
      success: true,
      parcel,
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/v1/parcels - Agent fetches all parcels (newest first)
router.get('/', authGuard, authorize('agent'), async (req, res, next) => {
  try {
    const parcels = await Parcel.find()
      .populate('originHubId', 'name city')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      parcels,
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/v1/parcels/my - Customer fetches their own parcels (newest first)
router.get('/my', authGuard, authorize('customer'), async (req, res, next) => {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .populate('originHubId', 'name city')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      parcels,
    });
  } catch (error) {
    next(error);
  }
});

// PATCH /api/v1/parcels/:id/cancel - Owner cancels a booked parcel
router.patch('/:id/cancel', authGuard, async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);

    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found',
      });
    }

    // Only the customer who booked the parcel may cancel it
    if (parcel.customerId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: you can only cancel your own parcels',
      });
    }

    if (parcel.status !== 'booked') {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel parcel with status '${parcel.status}'`,
      });
    }

    parcel.status = 'cancelled';
    await parcel.save();
    await parcel.populate('originHubId', 'name city');

    return res.status(200).json({
      success: true,
      parcel,
    });
  } catch (error) {
    next(error);
  }
});

// PATCH /api/v1/parcels/:id/status - Agent advances parcel status by one step in FLOW
router.patch('/:id/status', authGuard, authorize('agent'), async (req, res, next) => {
  try {
    const { status } = req.body || {};
    const parcel = await Parcel.findById(req.params.id);

    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found',
      });
    }

    const currentIndex = FLOW.indexOf(parcel.status);
    const nextIndex = FLOW.indexOf(status);

    // Allow only exact next step (index + 1); reject cancelled, delivered, or skipped steps
    if (currentIndex === -1 || nextIndex === -1 || nextIndex !== currentIndex + 1) {
      return res.status(400).json({
        success: false,
        message: `Invalid status transition from '${parcel.status}' to '${status}'`,
      });
    }

    parcel.status = status;
    await parcel.save();
    await parcel.populate('originHubId', 'name city');

    return res.status(200).json({
      success: true,
      parcel,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
