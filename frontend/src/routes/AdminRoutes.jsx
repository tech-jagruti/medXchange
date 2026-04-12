import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import AnimatedPage from '../components/shared/AnimatedPage.jsx';
import AdminLayout from '../layouts/AdminLayout';
import AdminDashboard from '../Pages/admin/AdminDashboard';
import AdminUsers from '../Pages/admin/AdminUsers';
import AdminProducts from '../Pages/admin/AdminProducts';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children }) => {
  const auth = useAuth();
  
  if (!auth) {
    console.error("AuthContext is missing!");
    return null; 
  }

  const { isAuthenticated } = auth;
  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

const AdminRoutes = () => {
  return (
    <Routes>
      <Route 
        path="/" 
        element={
          <ProtectedRoute>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AnimatedPage><AdminDashboard /></AnimatedPage>} />
        <Route path="users" element={<AnimatedPage><AdminUsers /></AnimatedPage>} /> 
        <Route path="products" element={<AnimatedPage><AdminProducts /></AnimatedPage>} />
      </Route>
      <Route path="*" element={<Navigate to="/admin" replace />} />
    </Routes>
  );
};

export default AdminRoutes;