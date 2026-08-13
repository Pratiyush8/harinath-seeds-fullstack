import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function ProtectedRoute({ children, requireSuper = false }) {
  const { isAdmin, isSuperAdmin } = useAuth();
  if (!isAdmin) return <Navigate to="/admin/login" replace />;
  if (requireSuper && !isSuperAdmin) return <Navigate to="/admin" replace />;
  return children;
}
