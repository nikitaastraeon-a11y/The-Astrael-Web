"use client";
import { Navigate, useLocation } from "@/lib/router";
import { useAuth } from "@/contexts/AuthContext";

/** Signed-in only. Waits for the browser's saved profile to be read before deciding. */
export default function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const { profile, ready } = useAuth();
  if (!ready) return null;
  return profile ? <>{children}</> : <Navigate to="/login" state={{ from: location.pathname }} replace />;
}
