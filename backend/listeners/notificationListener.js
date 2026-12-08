const parcelEvents = require('../events/parcelEvents');

// Helper that returns a Promise resolving after ms milliseconds
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Listen for 'parcel-booked' and simulate a non-blocking 2s SMS notification
parcelEvents.on('parcel-booked', async ({ trackingId, destinationCity, email }) => {
  try {
    console.log(
      `[NOTIFY] start | ${new Date().toISOString()} | Sending SMS to ${email} for ${trackingId} (${destinationCity})`
    );

    await wait(2000);

    console.log(
      `[NOTIFY] done  | ${new Date().toISOString()} | SMS sent to ${email} for ${trackingId}`
    );
  } catch (error) {
    console.error(`[NOTIFY] error | ${new Date().toISOString()} | ${error.message}`);
  }
});
