import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children, roles }) {
  const { dbUser, loading } = useAuth();

  if (loading) return <p>Loading...</p>;
  if (!dbUser) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(dbUser.role)) {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
}