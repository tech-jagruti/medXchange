import { useState, useEffect, useRef } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Package, BarChart3, Pill, ShoppingCart, Users, 
  User, LogOut, X, Building2, Phone, MapPin, FileText, 
  CheckCircle, Loader2, ShieldCheck, Save
} from "lucide-react";
import API from "../../api/axiosConfig";
import { useToast } from "../../hooks/useToast";

export default function DistNavbar({ isDark, onToggleDark }) {
  // ... state rest same ...
  const navigate = useNavigate();
  const toast = useToast();
  
  const [distData, setDistData] = useState({ 
    name: "Loading...", 
    full_name: "",
    email: "", 
    initials: "..",
    company_name: "",
    phone: "",
    gst_number: "",
    license_number: "",
    address: ""
  });
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  
  const [formData, setFormData] = useState({
    full_name: "",
    phone: "",
    company_name: "",
    gst_number: "",
    license_number: "",
    address: ""
  });
  
  const menuRef = useRef(null);

  const fetchProfileData = async () => {
    try {
      const res = await API.get("/distributor/profile");
      if (res.data) {
        const full_name = res.data.full_name || "";
        const name = res.data.company_name || full_name || "Distributor";
        const initials = name.trim().split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
        
        setDistData({ 
          name,
          full_name,
          email: res.data.email || "",
          initials,
          company_name: res.data.company_name || "",
          phone: res.data.phone || "",
          gst_number: res.data.gst_number || "",
          license_number: res.data.license_number || "",
          address: res.data.address || ""
        });
        localStorage.setItem("userName", full_name || name);
        setFormData({
          full_name,
          phone: res.data.phone || "",
          company_name: res.data.company_name || "",
          gst_number: res.data.gst_number || "",
          license_number: res.data.license_number || "",
          address: res.data.address || ""
        });
      }
    } catch (err) {
      console.error("Navbar Sync Error:", err);
    } finally {
      setIsFetching(false);
    }
  };

  useEffect(() => {
    fetchProfileData();
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg("");
    setSuccessMsg("");
    try {
      const res = await API.put(
        "/distributor/profile", 
        formData
      );
      if (res.data.success) {
        setSuccessMsg("Profile updated successfully!");
        await fetchProfileData();
        setTimeout(() => { setIsModalOpen(false); setSuccessMsg(""); }, 1500);
      } else {
        setErrorMsg(res.data.message || "Update failed");
      }
    } catch (err) {
      console.error("Update error:", err);
      setErrorMsg(err.response?.data?.message || err.response?.data?.error || "Failed to update profile");
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => { localStorage.clear(); navigate('/login'); };

  const openModal = () => {
    setFormData({
      full_name: distData.full_name || "",
      phone: distData.phone || "",
      company_name: distData.company_name || "",
      gst_number: distData.gst_number || "",
      license_number: distData.license_number || "",
      address: distData.address || ""
    });
    setIsModalOpen(true);
    setIsMenuOpen(false);
    setErrorMsg("");
    setSuccessMsg("");
  };

  return (
    <header className={`${isDark ? "bg-[#1a1a1a] border-gray-800" : "bg-white border-gray-200"} border-b sticky top-0 z-50 transition-colors duration-300`}>
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        
        <div className="flex items-center gap-4">
          {/* Mobile Menu Toggle */}
          <button 
            className="md:hidden p-2 text-gray-500 hover:text-gray-900 transition-colors"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X size={24} /> : <BarChart3 size={24} />}
          </button>

          {/* Logo */}
          <div className="flex items-center gap-2">
            <motion.div 
              whileHover={{ rotate: 10 }}
              className={`w-8 h-8 rounded-lg flex items-center justify-center ${isDark ? "bg-[#59C1BD]" : "bg-[#0D4C92]"}`}
            >
              <Package className="w-5 h-5 text-white" />
            </motion.div>
            <span className={`text-xl font-bold tracking-tight ${isDark ? "text-white" : "text-gray-900"}`}>
              medXchange
            </span>
          </div>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-8">
          {[
            { to: "/distributor", icon: BarChart3, label: "Dashboard" },
            { to: "/distributor/distmedicines", icon: Pill, label: "Medicines" },
            { to: "/distributor/orders", icon: ShoppingCart, label: "Orders" },
            { to: "/distributor/buyers", icon: Users, label: "Buyers" },
          ].map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/distributor"}
              className={({ isActive }) => `
                flex items-center gap-2 text-sm font-medium transition-colors
                ${isActive 
                  ? (isDark ? "text-[#59C1BD]" : "text-[#0D4C92]") 
                  : "text-gray-500 hover:text-gray-900"}
              `}
            >
              <item.icon size={16} />
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2 sm:gap-5">
          <motion.button 
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={onToggleDark} 
            className="p-2 text-gray-500 hover:text-gray-900 transition-colors"
          >
            {isDark ? "🌞" : "🌙"}
          </motion.button>

          <div className="relative" ref={menuRef}>
            <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="flex items-center gap-3 focus:outline-none group">
              <div className="hidden sm:block text-right">
                <p className={`text-sm font-semibold leading-none ${isDark ? "text-white" : "text-gray-900"}`}>
                  {distData.name}
                </p>
                <p className="text-xs text-gray-500 mt-1">Distributor</p>
              </div>
              <motion.div 
                whileHover={{ borderColor: "#0D4C92" }}
                className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm border-2 transition-all ${isDark ? "bg-gray-800 border-gray-700 text-white" : "bg-gray-100 border-white text-gray-900 shadow-sm"}`}
              >
                {distData.initials}
              </motion.div>
            </button>

            <AnimatePresence>
              {isMenuOpen && (
                <motion.div 
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className={`absolute right-0 mt-2 w-56 rounded-xl shadow-xl border py-2 z-50 origin-top-right overflow-hidden ${isDark ? "bg-[#1f1f1f] border-gray-800" : "bg-white border-gray-100"}`}
                >
                  {/* Mobile Mobile Navigation Links */}
                  <div className="md:hidden border-b border-gray-100 dark:border-gray-800 pb-2 mb-2">
                    {[
                      { to: "/distributor", icon: BarChart3, label: "Dashboard" },
                      { to: "/distributor/distmedicines", icon: Pill, label: "Medicines" },
                      { to: "/distributor/orders", icon: ShoppingCart, label: "Orders" },
                      { to: "/distributor/buyers", icon: Users, label: "Buyers" },
                    ].map((item) => (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        onClick={() => setIsMenuOpen(false)}
                        className={`
                          flex items-center gap-3 px-4 py-2 text-sm transition-colors
                          ${isDark ? "text-gray-300 hover:bg-gray-800" : "text-gray-600 hover:bg-gray-50"}
                        `}
                      >
                        <item.icon size={16} />
                        {item.label}
                      </NavLink>
                    ))}
                  </div>

                  <button 
                    onClick={openModal}
                    className={`w-full flex items-center gap-3 px-4 py-2 text-sm transition-colors ${isDark ? "text-gray-300 hover:bg-gray-800" : "text-gray-600 hover:bg-gray-50"}`}
                  >
                    <User size={16} /> Account Settings
                  </button>
                  <div className="h-px bg-gray-100 dark:bg-gray-800 my-1"></div>
                  <button 
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-2 text-sm font-medium text-red-500 hover:bg-red-50 transition-colors"
                  >
                    <LogOut size={16} /> Logout
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Account Settings Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm"
            />
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white rounded-2xl w-full max-w-md shadow-2xl max-h-[90vh] overflow-y-auto z-10 relative"
            >
              <div className="px-6 py-5 flex justify-between items-center border-b sticky top-0 bg-white z-10">
                <div>
                  <h3 className="text-lg font-semibold text-gray-800">Account Settings</h3>
                  <p className="text-sm text-gray-400 mt-0.5">Manage your profile & preferences</p>
                </div>
                <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600 p-1.5 hover:bg-gray-100 rounded-lg transition-all">
                  <X size={20} />
                </button>
              </div>

              {successMsg && (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mx-6 mt-4 p-3 bg-green-50 border border-green-200 rounded-lg flex items-center gap-2"
                >
                  <CheckCircle className="text-green-600" size={16} />
                  <p className="text-sm text-green-700">{successMsg}</p>
                </motion.div>
              )}
              {errorMsg && (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mx-6 mt-4 p-3 bg-red-50 border border-red-200 rounded-lg"
                >
                  <p className="text-sm text-red-600">{errorMsg}</p>
                </motion.div>
              )}

              {isFetching ? (
                <div className="p-16 flex items-center justify-center">
                  <Loader2 className="animate-spin text-blue-600" size={32} />
                </div>
              ) : (
                <form onSubmit={handleUpdateProfile} className="p-6 space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="block text-xs text-gray-500 font-medium">Full Name</label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                        <input
                          type="text"
                          value={formData.full_name}
                          onChange={(e) => setFormData({...formData, full_name: e.target.value})}
                          className="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#0D4C92]/20 focus:border-[#0D4C92] outline-none text-sm text-gray-700 bg-white transition-all"
                          placeholder="John Doe"
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-xs text-gray-500 font-medium">Phone Number</label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                        <input
                          type="tel"
                          value={formData.phone}
                          onChange={(e) => setFormData({...formData, phone: e.target.value})}
                          className="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#0D4C92]/20 focus:border-[#0D4C92] outline-none text-sm text-gray-700 bg-white transition-all"
                          placeholder="+91 00000 00000"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs text-gray-500 font-medium">Company / Organization Name</label>
                    <div className="relative">
                      <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                      <input
                        type="text"
                        value={formData.company_name}
                        onChange={(e) => setFormData({...formData, company_name: e.target.value})}
                        className="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#0D4C92]/20 focus:border-[#0D4C92] outline-none text-sm text-gray-700 bg-white transition-all"
                        placeholder="MedX Diagnostics"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="block text-xs text-gray-500 font-medium">GST Number</label>
                      <div className="relative">
                        <FileText className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                        <input
                          type="text"
                          value={formData.gst_number}
                          onChange={(e) => setFormData({...formData, gst_number: e.target.value})}
                          className="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#0D4C92]/20 focus:border-[#0D4C92] outline-none text-sm text-gray-700 bg-white transition-all"
                          placeholder="22AAAAA0000A1Z5"
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-xs text-gray-500 font-medium">Drug License No.</label>
                      <div className="relative">
                        <ShieldCheck className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                        <input
                          type="text"
                          value={formData.license_number}
                          onChange={(e) => setFormData({...formData, license_number: e.target.value})}
                          className="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#0D4C92]/20 focus:border-[#0D4C92] outline-none text-sm text-gray-700 bg-white transition-all"
                          placeholder="DL-12345/ABC"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs text-gray-500 font-medium">Business Address</label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-3 text-gray-400" size={16} />
                      <textarea
                        value={formData.address}
                        onChange={(e) => setFormData({...formData, address: e.target.value})}
                        rows="3"
                        className="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#0D4C92]/20 focus:border-[#0D4C92] outline-none text-sm text-gray-700 resize-none bg-white transition-all"
                        placeholder="123 Health Ave, Biotech Park..."
                      />
                    </div>
                  </div>

                  <div className="pt-2 space-y-3">
                    <div className="flex gap-3">
                      <button
                        type="button"
                        onClick={() => setIsModalOpen(false)}
                        className="flex-1 py-2.5 text-sm text-gray-500 bg-gray-100 rounded-xl hover:bg-gray-200 transition-all font-medium"
                      >
                        Discard
                      </button>
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        type="submit"
                        disabled={isLoading}
                        className="flex-1 py-2.5 text-sm text-white rounded-xl flex items-center justify-center gap-2 transition-all hover:opacity-90 disabled:opacity-50 bg-[#0D4C92] font-medium"
                      >
                        {isLoading ? <Loader2 size={16} className="animate-spin" /> : <><Save size={16} /> Save Changes</>}
                      </motion.button>
                    </div>
                    
                    <div className="pt-4 border-t border-gray-100">
                      <button
                        type="button"
                        onClick={async () => {
                          if (window.confirm("Are you sure you want to delete your distributor account? This action is permanent and will delete all your medicines, orders, and profile data.")) {
                            try {
                              setIsLoading(true);
                              const res = await API.delete("/auth/delete-account");
                              if (res.data.success) {
                                toast.success("Account deleted successfully.");
                                localStorage.clear();
                                window.location.href = "/login";
                              }
                            } catch (err) {
                              setErrorMsg(err.response?.data?.error || "Failed to delete account");
                            } finally {
                              setIsLoading(false);
                            }
                          }
                        }}
                        disabled={isLoading}
                        className="w-full py-2.5 text-sm text-red-600 bg-red-50 rounded-xl hover:bg-red-100 transition-all font-bold flex items-center justify-center gap-2"
                      >
                        <X size={16} /> Delete My Account
                      </button>
                    </div>
                  </div>
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </header>
  );
}