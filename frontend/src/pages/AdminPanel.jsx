import { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';
import { AuthContext } from '../context/AuthContext';

export default function AdminPanel() {
  const { customer, token, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState('');

  useEffect(() => {
    const fetchUsers = async () => {
      setLoading(true);
      setError('');

      try {
        const res = await api.get('/users', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setUsers(res.data.users || []);
      } catch (err) {
        if (err.response && err.response.status === 401) {
          logout();
          navigate('/');
          return;
        }
        setError(err.response?.data?.message || 'Unable to load users. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchUsers();
    }
  }, [token, logout, navigate]);

  const handleToggleRole = async (user) => {
    const nextRole = user.role === 'customer' ? 'agent' : 'customer';
    setError('');
    setUpdatingId(user._id);

    try {
      const res = await api.patch(
        `/users/${user._id}/role`,
        { role: nextRole },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      const updated = res.data.user;
      setUsers((prev) => prev.map((u) => (u._id === updated._id ? updated : u)));
    } catch (err) {
      if (err.response && err.response.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setError(err.response?.data?.message || 'Unable to update user role.');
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
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          </div>
          <div>
            <h1>Admin Panel</h1>
            <p className="subtitle">
              Manage registered accounts and assign customer or agent roles.
            </p>
          </div>
        </div>

        <div className="page-actions">
          {!loading && !error && (
            <span className="count-chip">
              {users.length} {users.length === 1 ? 'user' : 'users'}
            </span>
          )}
          <span className="status-pill purple">Admin Workspace</span>
        </div>
      </div>

      {loading && (
        <div className="state-card" role="status">
          <div className="spinner" aria-hidden="true" />
          <p>Loading users...</p>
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

      {!loading && !error && users.length === 0 && (
        <div className="state-card">
          <p>No users found.</p>
        </div>
      )}

      {!loading && users.length > 0 && (
        <div className="card table-card">
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th className="text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => {
                  const isAdmin = user.role === 'admin';
                  const isSelf = customer?._id === user._id;
                  const isUpdating = updatingId === user._id;

                  return (
                    <tr key={user._id}>
                      <td className="font-semibold">{user.name}</td>
                      <td className="text-muted">{user.email}</td>
                      <td>
                        <span
                          className={`status-pill ${
                            user.role === 'admin'
                              ? 'purple'
                              : user.role === 'agent'
                                ? 'blue'
                                : 'grey'
                          }`}
                        >
                          {user.role}
                        </span>
                      </td>
                      <td className="text-right">
                        {isAdmin || isSelf ? (
                          <span className="terminal-label">Protected</span>
                        ) : (
                          <button
                            type="button"
                            className="btn-secondary btn-sm"
                            disabled={isUpdating}
                            onClick={() => handleToggleRole(user)}
                          >
                            {isUpdating
                              ? 'Saving...'
                              : user.role === 'customer'
                                ? 'Make Agent'
                                : 'Make Customer'}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
