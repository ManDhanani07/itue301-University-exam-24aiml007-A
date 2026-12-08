const mongoose = require('mongoose');

// Validate parcel input synchronously before making any database calls
const validateParcel = (req, res, next) => {
  const { originHubId, destinationCity, weightKg, serviceType } = req.body || {};
  const errors = [];

  if (!originHubId) {
    errors.push('Origin hub ID is required');
  } else if (!mongoose.Types.ObjectId.isValid(originHubId)) {
    errors.push('Origin hub ID must be a valid ID');
  }

  if (!destinationCity || typeof destinationCity !== 'string' || destinationCity.trim() === '') {
    errors.push('Destination city is required');
  }

  if (weightKg === undefined || weightKg === null || weightKg === '') {
    errors.push('Weight in kg is required');
  } else if (typeof weightKg === 'boolean' || Number.isNaN(Number(weightKg))) {
    errors.push('Weight must be a valid number');
  } else {
    const weight = Number(weightKg);
    if (weight < 0.1 || weight > 30) {
      errors.push('Weight must be between 0.1 and 30 kg');
    }
  }

  if (serviceType !== undefined && !['standard', 'express'].includes(serviceType)) {
    errors.push('Service type must be standard or express');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: errors.join(', '),
    });
  }

  next();
};

module.exports = validateParcel;
