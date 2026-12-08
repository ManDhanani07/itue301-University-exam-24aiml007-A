import { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';
import { AuthContext } from '../context/AuthContext';

const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

const STATUS_COLOR_MAP = {
  booked: 'blue',
  'in-transit': 'orange',
  'out-for-delivery': 'purple',
  delivered: 'green',
  cancelled: 'grey',
};

// Return only the immediate next status in FLOW, or null if terminal
function getNextStatus(currentStatus) {
  const idx = FLOW.indexOf(currentStatus);
  if (idx === -1 || idx >= FLOW.length - 1) return null;
  return FLOW[idx + 1];
}

export default function AgentPanel() {
  const { token, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState('');

  useEffect(() => {
    const fetchAllParcels = async () => {
      setLoading(true);
      setError('');

      try {
        const res = await api.get('/parcels', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setParcels(res.data.parcels || []);
      } catch (err) {
        if (err.response && err.response.status === 401) {
          logout();
          navigate('/');
          return;
        }
        setError(err.response?.data?.message || 'Unable to load parcels. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchAllParcels();
    }
  }, [token, logout, navigate]);

  const handleAdvanceStatus = async (parcelId, nextStatus) => {
    setError('');
    setUpdatingId(parcelId);

    try {
      const res = await api.patch(
        `/parcels/${parcelId}/status`,
        { status: nextStatus },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      const updated = res.data.parcel;
      setParcels((prev) => prev.map((p) => (p._id === updated._id ? updated : p)));
    } catch (err) {
      if (err.response && err.response.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setError(err.response?.data?.message || 'Unable to update parcel status.');
    } finally {
      setUpdatingId('');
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
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
              <path d="m9 12 2 2 4-4" />
            </svg>
          </div>
          <div>
            <h1>Agent Panel</h1>
            <p className="subtitle">
              Advance active shipments sequentially through each delivery milestone.
            </p>
          </div>
        </div>

        <div className="page-actions">
          {!loading && !error && (
            <span className="count-chip">
              {parcels.length} {parcels.length === 1 ? 'parcel' : 'parcels'}
            </span>
          )}
          <span className="status-pill blue">Agent Workspace</span>
        </div>
      </div>

      <div className="agent-flow" aria-label="Parcel status transition order">
        <span className="flow-step">
          <span className="flow-num">1</span> booked
        </span>
        <span className="flow-arrow" aria-hidden="true">→</span>
        <span className="flow-step">
          <span className="flow-num">2</span> in-transit
        </span>
        <span className="flow-arrow" aria-hidden="true">→</span>
        <span className="flow-step">
          <span className="flow-num">3</span> out-for-delivery
        </span>
        <span className="flow-arrow" aria-hidden="true">→</span>
        <span className="flow-step">
          <span className="flow-num">4</span> delivered
        </span>
      </div>

      {loading && (
        <div className="state-card" role="status">
          <div className="spinner" aria-hidden="true" />
          <p>Loading all parcels...</p>
        </div>
      )}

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

      {!loading && !error && parcels.length === 0 && (
        <div className="state-card">
          <p>No parcels have been booked yet.</p>
        </div>
      )}

      {!loading && parcels.length > 0 && (
        <div className="parcel-grid">
          {parcels.map((parcel) => {
            const nextStatus = getNextStatus(parcel.status);
            const pillColor = STATUS_COLOR_MAP[parcel.status] || 'grey';
            const isUpdating = updatingId === parcel._id;

            return (
              <article key={parcel._id} className="parcel-card">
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
                      <strong className="tracking-id">{parcel.trackingId}</strong>
                    </div>
                  </div>

                  <div className="parcel-badges">
                    {parcel.serviceType === 'express' && (
                      <span className="express-tag">EXPRESS</span>
                    )}
                    <span className={`status-pill ${pillColor}`}>{parcel.status}</span>
                  </div>
                </div>

                <div className="parcel-card-body">
                  <div className="parcel-metric">
                    <span className="label">Route</span>
                    <span className="value">
                      {parcel.originHubId?.city || 'Hub'} → {parcel.destinationCity}
                    </span>
                  </div>

                  <div className="parcel-metric">
                    <span className="label">Weight</span>
                    <span className="value">{parcel.weightKg} kg</span>
                  </div>

                  <div className="parcel-metric">
                    <span className="label">Service</span>
                    <span className="value">{parcel.serviceType}</span>
                  </div>

                  <div className="parcel-metric highlight">
                    <span className="label">Charge</span>
                    <span className="value">₹{parcel.charge}</span>
                  </div>
                </div>

                <div className="parcel-actions">
                  <span className="parcel-action-hint">
                    {parcel.originHubId?.name || 'Origin hub'}
                  </span>

                  {nextStatus ? (
                    <button
                      type="button"
                      className="btn-primary btn-sm"
                      disabled={isUpdating}
                      onClick={() => handleAdvanceStatus(parcel._id, nextStatus)}
                    >
                      {isUpdating ? 'Updating...' : `Move to ${nextStatus}`}
                    </button>
                  ) : (
                    <span className="terminal-label">
                      {parcel.status === 'delivered' ? 'Completed' : 'Cancelled'}
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
