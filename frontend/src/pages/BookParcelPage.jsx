import { useContext, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/client';
import { AuthContext } from '../context/AuthContext';

export default function BookParcelPage() {
  const { token, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const [hubs, setHubs] = useState([]);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('1');
  const [serviceType, setServiceType] = useState('standard');

  const [bookedTrackingId, setBookedTrackingId] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Load operational hubs for the origin hub selector
  useEffect(() => {
    const fetchHubs = async () => {
      try {
        const res = await api.get('/hubs');
        const operationalHubs = (res.data.hubs || []).filter((hub) => hub.isOperational);
        setHubs(operationalHubs);
        if (operationalHubs.length > 0) {
          setOriginHubId(operationalHubs[0]._id);
        }
      } catch {
        setError('Unable to load origin hubs.');
      }
    };

    fetchHubs();
  }, []);

  // Derive selected hub and estimated charge during render (not stored in state)
  const selectedHub = hubs.find((hub) => hub._id === originHubId);
  const numericWeight = Number(weightKg);
  const estimatedCharge =
    numericWeight >= 0.1 && numericWeight <= 30
      ? Math.round((50 + 20 * numericWeight) * (serviceType === 'express' ? 1.5 : 1))
      : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBookedTrackingId('');
    setSubmitting(true);

    try {
      const res = await api.post(
        '/parcels',
        {
          originHubId,
          destinationCity,
          weightKg: Number(weightKg),
          serviceType,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setBookedTrackingId(res.data.parcel.trackingId);
      setDestinationCity('');
      setWeightKg('1');
      setServiceType('standard');
    } catch (err) {
      if (err.response && err.response.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setError(err.response?.data?.message || 'Failed to book parcel.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section>
      <div className="page-header">
        <div className="page-header-left">
          <div className="page-icon-box" aria-hidden="true">
            <svg
              width="22"
              height="22"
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
          </div>
          <div>
            <h1>Book a Parcel</h1>
            <p className="subtitle">
              Dispatch from an operational origin hub and review your live rate estimate.
            </p>
          </div>
        </div>
      </div>

      {bookedTrackingId && (
        <div className="booking-success-card" role="status">
          <div className="booking-success-main">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
            <div>
              <strong>Parcel Booked Successfully</strong>
              <p>Keep this tracking ID to monitor your shipment status:</p>
              <span className="tracking-highlight">{bookedTrackingId}</span>
            </div>
          </div>
          <Link to="/my-parcels" className="btn-secondary">
            Go to My Parcels
          </Link>
        </div>
      )}

      <div className="booking-layout">
        <div className="card">
          <h2>Shipment Details</h2>
          <p className="subtitle">Fill in hub, destination, weight, and delivery speed.</p>

          {error && (
            <div className="alert error" role="alert">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="form">
            <label className="field">
              <span>Origin Hub (Operational Only)</span>
              <select
                value={originHubId}
                onChange={(e) => setOriginHubId(e.target.value)}
                required
              >
                <option value="">-- Select Origin Hub --</option>
                {hubs.map((hub) => (
                  <option key={hub._id} value={hub._id}>
                    {hub.name} — {hub.city} ({hub.pincode})
                  </option>
                ))}
              </select>
            </label>

            <label className="field">
              <span>Destination City</span>
              <input
                type="text"
                value={destinationCity}
                onChange={(e) => setDestinationCity(e.target.value)}
                placeholder="Ahmedabad"
                required
              />
            </label>

            <label className="field">
              <span>Weight (kg)</span>
              <input
                type="number"
                min="0.1"
                max="30"
                step="0.1"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                required
              />
              <span className="field-hint">Allowed range: 0.1 kg to 30 kg</span>
            </label>

            <label className="field">
              <span>Service Type</span>
              <select value={serviceType} onChange={(e) => setServiceType(e.target.value)}>
                <option value="standard">Standard</option>
                <option value="express">Express (1.5x)</option>
              </select>
            </label>

            <button type="submit" className="btn-primary" disabled={submitting}>
              <span>{submitting ? 'Booking...' : 'Confirm & Book Parcel'}</span>
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </button>
          </form>
        </div>

        <aside className="summary-card" aria-label="Booking summary">
          <div className="summary-card-header">
            <span className="summary-header-title">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" y1="13" x2="8" y2="13" />
                <line x1="16" y1="17" x2="8" y2="17" />
              </svg>
              <span>Booking Summary</span>
            </span>
            {serviceType === 'express' && <span className="express-tag">EXPRESS</span>}
          </div>

          <div className="summary-route-banner">
            <span>{selectedHub ? selectedHub.city : 'Origin Hub'}</span>
            <svg
              className="summary-route-arrow"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="12 5 19 12 12 19" />
            </svg>
            <span>{destinationCity.trim() || 'Destination'}</span>
          </div>

          <div className="summary-rows">
            <div className="summary-row">
              <span className="summary-label">Origin Hub</span>
              <span className="summary-value">
                {selectedHub ? `${selectedHub.name} (${selectedHub.city})` : 'Not selected'}
              </span>
            </div>
            <div className="summary-row">
              <span className="summary-label">Destination</span>
              <span className="summary-value">
                {destinationCity.trim() || 'Not entered'}
              </span>
            </div>
            <div className="summary-row">
              <span className="summary-label">Weight</span>
              <span className="summary-value">
                {numericWeight >= 0.1 && numericWeight <= 30 ? `${numericWeight} kg` : '—'}
              </span>
            </div>
            <div className="summary-row">
              <span className="summary-label">Service</span>
              <span className="summary-value">
                {serviceType === 'express' ? 'Express (1.5x)' : 'Standard'}
              </span>
            </div>
          </div>

          <div className="summary-total">
            <div className="summary-total-label">
              <span>Estimated Charge</span>
              <small>Base ₹50 + ₹20/kg</small>
            </div>
            <strong>₹{estimatedCharge}</strong>
          </div>
        </aside>
      </div>
    </section>
  );
}
