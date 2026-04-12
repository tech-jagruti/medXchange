import React, { useState, useEffect, useRef } from "react";
import { NavLink, useNavigate, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Package, LayoutGrid, Store, ShoppingCart, User, LogOut, Users, X } from "lucide-react";
import { useCart } from "../../context/CartContext";
import { useAuth } from "../../context/AuthContext";
import AccountSettings from "./AccountSettings";

export default function BuyerNavbar() {
  // ... rest same ...
  const navigate = useNavigate();
  const { cartCount } = useCart();
  const { user, updateUser } = useAuth();
  
  const displayName = user?.full_name || localStorage.getItem("userName") || "Buyer";
  const userEmail = user?.email || "";
  const userInitials = displayName.charAt(0).toUpperCase();
  
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const menuRef = useRef(null);

  useEffect(() => {
    const closeMenu = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setIsMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", closeMenu);
    return () => document.removeEventListener("mousedown", closeMenu);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("adminToken");
    localStorage.removeItem("buyerToken");
    localStorage.removeItem("userData");
    localStorage.removeItem("userName");
    localStorage.removeItem("userRole");
    navigate('/login');
  };

  const handleUserUpdate = (updatedUser) => {
    if (updateUser) {
      updateUser(updatedUser);
    }
    localStorage.setItem("userName", updatedUser.full_name);
    localStorage.setItem("userData", JSON.stringify(updatedUser));
  };

  const themeColor = "#016B61";

  return (
    <header className="bg-white border-b border-gray-100 sticky top-0 z-50 h-16 flex items-center shadow-sm">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-10 w-full flex justify-between items-center relative">
        
        <div className="flex items-center gap-2 sm:w-1/4">
          {/* Mobile Menu Toggle */}
          <button 
            className="md:hidden p-2 text-gray-500 hover:text-gray-900 transition-colors"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X size={24} /> : <LayoutGrid size={24} />}
          </button>

          <motion.div 
            whileHover={{ rotate: 10 }}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-white"
            style={{ backgroundColor: themeColor }}
          >
            <Package size={18} />
          </motion.div>
          <span className="text-xl font-bold text-gray-900 hidden xs:block">medXchange</span>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex absolute left-1/2 -translate-x-1/2 items-center gap-6 lg:gap-10">
          {[
            { to: "/buyer/dashboard", icon: LayoutGrid, label: "Dashboard" },
            { to: "/buyer/marketplace", icon: Store, label: "Marketplace" },
            { to: "/buyer/connections", icon: Users, label: "Connections" },
            { to: "/buyer/medicines", icon: Package, label: "Medicines" },
            { to: "/buyer/orders", icon: Package, label: "My Orders" },
          ].map((item) => (
            <NavLink 
              key={item.to} 
              to={item.to} 
              className={({ isActive }) => `flex items-center gap-2 text-sm font-semibold transition-colors duration-200 ${isActive ? "" : "text-gray-500 hover:text-gray-700"}`}
              style={({ isActive }) => isActive ? { color: themeColor } : {}}
            >
              <item.icon size={18} /> {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-3 sm:gap-5 sm:w-1/4 justify-end">
          <Link to="/buyer/cart" className="relative text-gray-400 hover:text-gray-600 transition-colors">
            <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
              <ShoppingCart size={22} />
            </motion.div>
            {cartCount > 0 && (
              <motion.span 
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute -top-2 -right-2 text-white text-[10px] w-4 h-4 flex items-center justify-center rounded-full"
                style={{ backgroundColor: themeColor }}
              >
                {cartCount}
              </motion.span>
            )}
          </Link>
          <div className="h-8 w-px bg-gray-200 hidden sm:block"></div>
          
          <div className="relative" ref={menuRef}>
            <button 
              onClick={() => setIsMenuOpen(!isMenuOpen)} 
              className="flex items-center gap-3 group focus:outline-none"
            >
              <div className="text-right hidden lg:block leading-none">
                <p className="text-[10px] font-bold text-gray-400 uppercase mb-1">Buyer Account</p>
                <p className="text-sm font-bold text-gray-800">{displayName}</p>
              </div>
              <motion.div 
                whileHover={{ borderColor: themeColor }}
                className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center border-2 border-transparent font-bold text-gray-600 transition-all font-sans"
              >
                {userInitials}
              </motion.div>
            </button>

            <AnimatePresence>
              {isMenuOpen && (
                <motion.div 
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="absolute right-0 mt-3 w-56 bg-white border border-gray-100 shadow-xl rounded-xl py-2 z-50 origin-top-right overflow-hidden"
                >
                  {/* Mobile Navigation Links */}
                  <div className="md:hidden border-b border-gray-100 pb-2 mb-2">
                    {[
                      { to: "/buyer/dashboard", icon: LayoutGrid, label: "Dashboard" },
                      { to: "/buyer/marketplace", icon: Store, label: "Marketplace" },
                      { to: "/buyer/connections", icon: Users, label: "Connections" },
                      { to: "/buyer/medicines", icon: Package, label: "Medicines" },
                      { to: "/buyer/orders", icon: Package, label: "My Orders" },
                    ].map((item) => (
                      <NavLink 
                        key={item.to} 
                        to={item.to} 
                        onClick={() => setIsMenuOpen(false)}
                        className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 font-semibold hover:bg-slate-50 transition-colors"
                        style={({ isActive }) => isActive ? { color: themeColor } : {}}
                      >
                        <item.icon size={16} /> {item.label}
                      </NavLink>
                    ))}
                  </div>

                  <button 
                    onClick={() => { setIsSettingsOpen(true); setIsMenuOpen(false); }}
                    className="w-full flex items-center gap-3 px-4 py-2 text-sm text-gray-700 font-semibold hover:bg-slate-50 transition-colors"
                  >
                    <User size={16} className="text-gray-400"/> Account Settings
                  </button>
                  <div className="h-px bg-gray-100 my-1"></div>
                  <button 
                    onClick={handleLogout} 
                    className="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-500 font-bold hover:bg-red-50 transition-colors"
                  >
                    <LogOut size={16}/> Logout
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <AccountSettings 
          isOpen={isSettingsOpen} 
          onClose={() => setIsSettingsOpen(false)}
          userData={{ full_name: displayName, email: userEmail }}
          onUpdateUser={handleUserUpdate}
        />
      </div>
    </header>
  );
}

