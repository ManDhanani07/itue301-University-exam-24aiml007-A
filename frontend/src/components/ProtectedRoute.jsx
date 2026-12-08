import { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

export default function ProtectedRoute({ children, requiredRole }) {
  const { token, role } = useContext(AuthContext);

  // Redirect unauthenticated users to the login page
  if (!token) {
    return <Navigate to="/" replace />;
  }

  // Redirect users without the required role to their own home route
  if (requiredRole && role !== requiredRole) {
    if (role === 'agent') return <Navigate to="/agent" replace />;
    if (role === 'admin') return <Navigate to="/admin" replace />;
    return <Navigate to="/my-parcels" replace />;
  }

  return children;
}
