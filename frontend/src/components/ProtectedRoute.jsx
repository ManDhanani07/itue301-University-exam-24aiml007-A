import { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

export default function ProtectedRoute({ children, requiredRole }) {
  const { token, role } = useContext(AuthContext);

  // Redirect unauthenticated users to the login page
  if (!token) {
    return <Navigate to="/" replace />;
  }

  // Redirect non-agents away from agent-only routes
  if (requiredRole && role !== requiredRole) {
    return <Navigate to="/my-parcels" replace />;
  }

  return children;
}
