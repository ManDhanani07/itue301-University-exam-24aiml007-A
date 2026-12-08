import { useContext, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/client';
import ParcelCard from '../components/ParcelCard';
import { AuthContext } from '../context/AuthContext';

export default function MyParcelsPage() {
  const { token, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    const fetchParcels = async () => {
      setLoading(true);
      setError('');

      try {
        const res = await api.get('/parcels/my', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setParcels(res.data.parcels || []);
      } catch (err) {
        if (err.response && err.response.status === 401) {
          logout();
          navigate('/');
          return;
        }
        setError('Unable to load your parcels. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchParcels();
    }
  }, [token, logout, navigate]);

  // Cancel a booked parcel by finding its _id from trackingId and updating state locally
  const handleCancel = async (trackingId) => {
    const target = parcels.find((p) => p.trackingId === trackingId);
    if (!target) return;

    try {
      const res = await api.patch(
        `/parcels/${target._id}/cancel`,
        {},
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
      setError(err.response?.data?.message || 'Unable to cancel parcel.');
    }
  };

  const filteredParcels =
    statusFilter === 'All'
      ? parcels
      : parcels.filter((parcel) => parcel.status === statusFilter);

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
              <rect x="1" y="3" width="15" height="13" />
              <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
              <circle cx="5.5" cy="18.5" r="2.5" />
              <circle cx="18.5" cy="18.5" r="2.5" />
            </svg>
          </div>
          <div>
            <h1>My Parcels</h1>
            <p className="subtitle">
              Track shipments, filter by status, or cancel booked orders.
            </p>
          </div>
        </div>

        <div className="page-actions">
          {!loading && !error && (
            <span className="count-chip">
              {filteredParcels.length}{' '}
              {filteredParcels.length === 1 ? 'shipment' : 'shipments'}
            </span>
          )}

          <div className="filter-control">
            <label htmlFor="status-filter">Status</label>
            <select
              id="status-filter"
              className="filter-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All</option>
              <option value="booked">booked</option>
              <option value="in-transit">in-transit</option>
              <option value="out-for-delivery">out-for-delivery</option>
              <option value="delivered">delivered</option>
              <option value="cancelled">cancelled</option>
            </select>
          </div>

          <Link to="/book" className="btn-primary">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Book Parcel
          </Link>
        </div>
      </div>

      {loading && (
        <div className="state-card" role="status">
          <div className="spinner" aria-hidden="true" />
          <p>Loading your parcels...</p>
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

      {!loading && !error && filteredParcels.length === 0 && (
        <div className="state-card">
          <svg
            width="38"
            height="38"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
            <path d="m3.3 7 8.7 5 8.7-5" />
            <path d="M12 22V12" />
          </svg>
          <p>
            {parcels.length === 0
              ? 'You have not booked any parcels yet.'
              : 'No parcels match the selected status filter.'}
          </p>
          {parcels.length === 0 && (
            <Link to="/book" className="btn-primary">
              Book Your First Parcel
            </Link>
          )}
        </div>
      )}

      {!loading && filteredParcels.length > 0 && (
        <div className="parcel-grid">
          {filteredParcels.map((parcel) => (
            <ParcelCard
              key={parcel._id}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </section>
  );
}
