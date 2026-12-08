// Map each parcel status to its pill colour class
const STATUS_COLOR_MAP = {
  booked: 'blue',
  'in-transit': 'orange',
  'out-for-delivery': 'purple',
  delivered: 'green',
  cancelled: 'grey',
};

// Pure presentational card displaying parcel details and conditional actions
export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  const pillColor = STATUS_COLOR_MAP[status] || 'grey';

  return (
    <article className="parcel-card">
      <div className="parcel-card-header">
        <div className="parcel-title-group">
          <strong className="tracking-id">{trackingId}</strong>
          {serviceType === 'express' && <span className="express-tag">EXPRESS</span>}
        </div>
        <span className={`status-pill ${pillColor}`}>{status}</span>
      </div>

      <div className="parcel-details">
        <p>
          <span className="label">Destination:</span> {destinationCity}
        </p>
        <p>
          <span className="label">Weight:</span> {weightKg} kg
        </p>
        <p>
          <span className="label">Service:</span> {serviceType}
        </p>
        <p>
          <span className="label">Charge:</span> ₹{charge}
        </p>
      </div>

      {status === 'booked' && (
        <div className="parcel-actions">
          <button
            type="button"
            className="btn-danger"
            onClick={() => onCancel(trackingId)}
          >
            Cancel
          </button>
        </div>
      )}
    </article>
  );
}
