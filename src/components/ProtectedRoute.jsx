import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function ProtectedRoute({ children }) {
  const { customer, token } = useAuth();

  if (!customer || !token) {
    return <Navigate to="/" replace />;
  }

  return children;
}

export default ProtectedRoute;