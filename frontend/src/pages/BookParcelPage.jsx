import { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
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

  // Derive estimated charge during render (not stored in state)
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
    <section className="card form-card">
      <h1>Book a Parcel</h1>
      <p className="subtitle">Choose an operational hub, weight, and delivery speed.</p>

      {error && <p className="alert error">{error}</p>}
      {bookedTrackingId && (
        <div className="alert success">
          Parcel booked! Tracking ID: <strong>{bookedTrackingId}</strong>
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
          <span>Weight (0.1 – 30 kg)</span>
          <input
            type="number"
            min="0.1"
            max="30"
            step="0.1"
            value={weightKg}
            onChange={(e) => setWeightKg(e.target.value)}
            required
          />
        </label>

        <label className="field">
          <span>Service Type</span>
          <select value={serviceType} onChange={(e) => setServiceType(e.target.value)}>
            <option value="standard">Standard</option>
            <option value="express">Express (1.5x)</option>
          </select>
        </label>

        <div className="estimate-box">
          <span>Estimated Charge:</span>
          <strong>₹{estimatedCharge}</strong>
        </div>

        <button type="submit" className="btn-primary" disabled={submitting}>
          {submitting ? 'Booking...' : 'Book Parcel'}
        </button>
      </form>
    </section>
  );
}
