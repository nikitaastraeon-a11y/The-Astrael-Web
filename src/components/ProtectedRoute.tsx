import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
export default function ProtectedRoute({children}: {children: React.ReactNode}) {
  const location = useLocation();
  return useAuth().profile ? <>{children}</> : <Navigate to="/login" state={{from:location.pathname}} replace/>;
}
