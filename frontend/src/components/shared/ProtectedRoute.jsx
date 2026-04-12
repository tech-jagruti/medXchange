import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

/**
 * ProtectedRoute component - handles both authentication and role-based access control.
 * @param {string} allowedRole - The required role to access these routes (e.g., 'admin', 'buyer', 'distributor').
 * @returns {JSX.Element} - The protected content or a redirect to login/unauthorized.
 */
const ProtectedRoute = ({ allowedRole }) => {
  const { isAuthenticated, user, loading } = useAuth();

  // If loading user profile, show a placeholder (or null)
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-[#0D4C92] border-t-transparent rounded-full animate-spin"></div>
          <p className="text-gray-500 font-medium animate-pulse">Checking authorization...</p>
        </div>
      </div>
    );
  }

  // 1. Not authenticated at all -> Redirect to Login
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // 2. Authenticated but role doesn't match -> Redirect to their respective dashboard
  const userRole = user?.role?.toLowerCase() || localStorage.getItem("userRole")?.toLowerCase();

  if (allowedRole && userRole !== allowedRole.toLowerCase()) {
    console.warn(`Access Denied: Required ${allowedRole}, but user is ${userRole}`);
    
    // Redirect based on current role to avoid getting stuck
    if (userRole === "admin") return <Navigate to="/admin" replace />;
    if (userRole === "distributor") return <Navigate to="/distributor" replace />;
    if (userRole === "buyer") return <Navigate to="/buyer/dashboard" replace />;
    
    // Default fallback if role is unknown or missing
    return <Navigate to="/login" replace />;
  }

  // 3. Authorized -> Render the child routes
  return <Outlet />;
};

export default ProtectedRoute;
