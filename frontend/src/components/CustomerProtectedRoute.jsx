import { Navigate, useLocation } from "react-router-dom";
import { useCustomerAuth } from "../context/CustomerAuthContext.jsx";

export default function CustomerProtectedRoute({ children }) {
  const { isCustomer } = useCustomerAuth();
  const location = useLocation();
  if (!isCustomer) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return children;
}
