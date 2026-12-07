import { Navigate } from "react-router";
import { useAuth } from "./AuthContext";

export function RedirectedRoute({ children }: { children: React.ReactNode }) {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="w-screen h-screen flex items-center justify-center">
        Loading...
      </div>
    )
  }

  if (!isAuthenticated) {
    return children;
  }

  if (user && ["teacher", "student"].includes(user.role) && user.can_vote) {
    return <Navigate to="/voting" replace />
  }

  if (user && user.role == "admin") {
    return <Navigate to="/admin" replace />
  }

  return children;
}