import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cream">
        <div className="h-8 w-8 rounded-full border-2 border-gray-200 border-t-brand animate-spin" />
      </div>
    );
  }

  if (!user) {
    // Mirrors the "Sign in to continue" gate seen in the reference flow.
    return <Navigate to="/sign-in" state={{ from: location }} replace />;
  }

  return children;
}
