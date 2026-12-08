// Map each parcel status to its pill colour class
const STATUS_COLOR_MAP = {
  booked: 'blue',
  'in-transit': 'orange',
  'out-for-delivery': 'purple',
  delivered: 'green',
  cancelled: 'grey',
};

// Pure presentational waybill card displaying parcel details and conditional actions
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
        <div className="parcel-id-block">
          <span className="parcel-id-icon" aria-hidden="true">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
              <path d="m3.3 7 8.7 5 8.7-5" />
              <path d="M12 22V12" />
            </svg>
          </span>
          <div>
            <span className="tracking-caption">Tracking ID</span>
            <strong className="tracking-id">{trackingId}</strong>
          </div>
        </div>

        <div className="parcel-badges">
          {serviceType === 'express' && <span className="express-tag">EXPRESS</span>}
          <span className={`status-pill ${pillColor}`}>{status}</span>
        </div>
      </div>

      <div className="parcel-card-body">
        <div className="parcel-metric">
          <span className="label">
            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
            Destination
          </span>
          <span className="value">{destinationCity}</span>
        </div>

        <div className="parcel-metric">
          <span className="label">Weight</span>
          <span className="value">{weightKg} kg</span>
        </div>

        <div className="parcel-metric">
          <span className="label">Service</span>
          <span className="value">{serviceType}</span>
        </div>

        <div className="parcel-metric highlight">
          <span className="label">Charge</span>
          <span className="value">₹{charge}</span>
        </div>
      </div>

      {status === 'booked' && (
        <div className="parcel-actions">
          <span className="parcel-action-hint">Awaiting hub dispatch</span>
          <button
            type="button"
            className="btn-danger"
            onClick={() => onCancel(trackingId)}
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="15" y1="9" x2="9" y2="15" />
              <line x1="9" y1="9" x2="15" y2="15" />
            </svg>
            Cancel
          </button>
        </div>
      )}
    </article>
  );
}
