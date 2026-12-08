import { useContext } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

export default function NavBar() {
  const { customer, token, role, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const initial = customer?.name ? customer.name.trim().charAt(0) : 'U';
  const homePath = !token
    ? '/'
    : role === 'agent'
      ? '/agent'
      : role === 'admin'
        ? '/admin'
        : '/my-parcels';

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to={homePath} className="brand">
          <span className="brand-icon" aria-hidden="true">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
              <path d="m3.3 7 8.7 5 8.7-5" />
              <path d="M12 22V12" />
            </svg>
          </span>
          <span>SwiftParcel</span>
        </Link>

        {token && (
          <nav className="nav-center" aria-label="Primary navigation">
            {role === 'customer' && (
              <>
                <NavLink
                  to="/book"
                  className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
                >
                  Book Parcel
                </NavLink>
                <NavLink
                  to="/my-parcels"
                  className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
                >
                  My Parcels
                </NavLink>
              </>
            )}

            {role === 'agent' && (
              <NavLink
                to="/agent"
                className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
              >
                Agent Panel
              </NavLink>
            )}

            {role === 'admin' && (
              <NavLink
                to="/admin"
                className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
              >
                Admin Panel
              </NavLink>
            )}
          </nav>
        )}

        {token && (
          <div className="nav-right">
            <div className="nav-user-pill">
              <span className="user-avatar" aria-hidden="true">
                {initial}
              </span>
              <span className="nav-user">{customer?.name}</span>
              <span className="role-badge">{role}</span>
            </div>
            <button type="button" className="btn-nav-logout" onClick={handleLogout}>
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
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
              Logout
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
