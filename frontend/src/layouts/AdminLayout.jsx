import React, { useState } from 'react';
import { Link, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { LayoutDashboard, Users, Package, LogOut, Shield, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const AdminLayout = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navLinks = [
    { to: "/admin", icon: <LayoutDashboard size={20} />, label: "Dashboard" },
    { to: "/admin/users", icon: <Users size={20} />, label: "Users" },
    { to: "/admin/products", icon: <Package size={20} />, label: "Products" },
  ];

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);
  const closeSidebar = () => setIsSidebarOpen(false);

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Mobile Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden backdrop-blur-sm transition-opacity"
          onClick={closeSidebar}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed lg:static inset-y-0 left-0 w-64 bg-white border-r border-gray-200 
        flex flex-col z-50 transition-transform duration-300 ease-in-out
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="p-6 flex items-center justify-between border-b">
          <div className="flex items-center gap-2">
            <Shield className="text-rose-600" />
            <span className="text-xl font-bold text-gray-800">MedXchange</span>
          </div>
          <button className="lg:hidden text-gray-500 hover:text-rose-600" onClick={closeSidebar}>
            <X size={24} />
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {navLinks.map((link) => (
            <Link 
              key={link.to} 
              to={link.to} 
              onClick={closeSidebar}
              className={`
                flex items-center gap-3 p-3 rounded-xl font-medium transition-all
                ${location.pathname === link.to 
                  ? 'bg-rose-50 text-rose-600' 
                  : 'text-gray-700 hover:bg-rose-50 hover:text-rose-600'}
              `}
            >
              {link.icon} {link.label}
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t">
          <button 
            onClick={handleLogout} 
            className="flex w-full items-center gap-3 p-3 rounded-xl hover:bg-red-50 text-gray-600 hover:text-red-600 font-medium transition-all"
          >
            <LogOut size={20} /> Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-gray-200 flex items-center px-4 md:px-8 justify-between sticky top-0 z-30">
          <div className="flex items-center gap-4">
            <button 
              className="lg:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              onClick={toggleSidebar}
            >
              <Menu size={24} />
            </button>
            <h2 className="font-semibold text-gray-700 truncate">Admin Panel</h2>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden sm:block text-sm font-medium text-gray-500">Admin</span>
            <div className="h-8 w-8 rounded-full bg-rose-600 text-white flex items-center justify-center font-bold shadow-sm">A</div>
          </div>
        </header>
        
        <div className="flex-1 overflow-y-auto p-4 md:p-8">
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;