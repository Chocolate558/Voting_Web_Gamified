import { Navigate, useLocation } from "react-router";
import { useAuth } from "./AuthContext";

export function ProtectedRoute({ to, children }: { to: 'votingPage' | 'adminPage', children: React.ReactNode }) {
  const { isAuthenticated, isLoading, user } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <div className="min-h-screen grid place-items-center">Loading…</div>;
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        state={{ from: location.pathname + location.search }}
        replace
      />
    );
  }

  if (
    (to == "votingPage" && !user?.can_vote) || 
    (to == "adminPage" && user?.role != "admin")
  ) {
    return (
      <Navigate
        to="/unauthorizedPage"
      />
    )
  }

  return children;
}