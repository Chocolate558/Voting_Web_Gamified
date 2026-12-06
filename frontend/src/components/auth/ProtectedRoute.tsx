import { Navigate, useLocation } from 'react-router';

export function ProtectedRoute({ isAuthenticated, children }: { isAuthenticated: boolean; children: React.ReactNode }) {
  const location = useLocation();

  if (!isAuthenticated) {
    // Automatically saves '/voting' or '/game' in state
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  return <>{children}</>;
}