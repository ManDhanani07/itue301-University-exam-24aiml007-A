import { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';
import ParcelCard from '../components/ParcelCard';
import { AuthContext } from '../context/AuthContext';

const STATUS_FILTERS = [
  'All',
  'booked',
  'in-transit',
  'out-for-delivery',
  'delivered',
  'cancelled',
];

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
    <section className="page-section">
      <h1>My Parcels</h1>

      <div className="filter-bar">
        {STATUS_FILTERS.map((status) => (
          <button
            key={status}
            type="button"
            className={`filter-btn ${statusFilter === status ? 'active' : ''}`}
            onClick={() => setStatusFilter(status)}
          >
            {status}
          </button>
        ))}
      </div>

      {loading && <p className="status-message">Loading your parcels...</p>}
      {error && <p className="alert error">{error}</p>}

      {!loading && !error && filteredParcels.length === 0 && (
        <p className="status-message">No parcels found for this filter.</p>
      )}

      {!loading && (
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
