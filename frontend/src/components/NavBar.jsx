import { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

export default function NavBar() {
  const { customer, token, role, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to={token ? '/my-parcels' : '/'} className="brand">
          SwiftParcel
        </Link>

        <div className="nav-links">
          {token ? (
            <>
              <Link to="/book" className="nav-link">
                Book Parcel
              </Link>
              <Link to="/my-parcels" className="nav-link">
                My Parcels
              </Link>
              {role === 'agent' && (
                <Link to="/agent" className="nav-link">
                  Agent Panel
                </Link>
              )}
              <span className="nav-user">
                {customer?.name} ({role})
              </span>
              <button type="button" className="btn-outline" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <Link to="/" className="nav-link">
              Login
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
