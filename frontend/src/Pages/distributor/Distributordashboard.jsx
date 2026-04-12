import React, { useContext, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  TrendingUp,Package,ShoppingCart,Users,  AlertCircle, Loader2, AlertTriangle,Check,X, User,Mail,Phone,MapPin,
} from "lucide-react";
import { DistThemeContext } from "../../layouts/DistributorLayout.jsx";
import API from "../../api/axiosConfig";
import { useToast } from "../../hooks/useToast";

export default function DistDashboard() {
  const { isDark } = useContext(DistThemeContext);
  const toast = useToast();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [requests, setRequests] = useState([]);
  const [reqLoading, setReqLoading] = useState(true);

  // Fetch dashboard data
  useEffect(() => {
    let isMounted = true;
    const fetchDashboardData = async () => {
      try {
        const res = await API.get("/distributor/reports/dashboard-summary");
        if (isMounted) setData(res.data);
      } catch (err) {
        if (!isMounted) return;
        setError(err.response?.data?.error || err.message || "Failed to load dashboard");
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    fetchDashboardData();
    return () => { isMounted = false; };
  }, [navigate]);

  // Fetch connection requests
  useEffect(() => {
    const fetchRequests = async () => {
      try {
        setReqLoading(true);
        const res = await API.get("/distributor/connections/requests");
        if (res.data.success) {
          // Only show pending requests on dashboard
          setRequests(res.data.data.filter(r => r.status === "pending"));
        }
      } catch (err) {
        console.error("Connection requests fetch error:", err);
      } finally {
        setReqLoading(false);
      }
    };
    fetchRequests();
  }, []);

  const handleAction = async (requestId, action) => {
    try {
      const res = await API.put(`/distributor/connections/requests/${requestId}/${action}`);
      if (res.data.success) {
        toast.success(action === "accept" ? "Request accepted!" : "Request rejected");
        setRequests(prev => prev.filter(r => r.id !== requestId));
      }
    } catch (err) {
      toast.error(err.response?.data?.error || `Failed to ${action} request`);
    }
  };

  const gradientStyle = isDark ? { background: "#59C1BD" } : { background: "#0D4C92" };

  if (loading)
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="animate-spin text-blue-600" size={40} />
      </div>
    );

  if (error)
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <AlertCircle className="mx-auto text-red-500 mb-2" size={40} />
          <p className="text-red-500 mb-2">Error: {error}</p>
          <button onClick={() => navigate("/login")} className="mt-4 px-4 py-2 bg-blue-600 text-white rounded">
            Go to Login
          </button>
        </div>
      </div>
    );

  const stats = [
    {
      label: "Total Revenue",
      value: `₹${(data?.revenue || data?.total_revenue || 0).toLocaleString()}`,
      change: "+12.5%", icon: TrendingUp, trend: "up",
    },
    {
      label: "Total Orders",
      value: data?.orders || data?.total_orders || 0,
      change: "+8.2%", icon: ShoppingCart, trend: "up",
    },
    {
      label: "Medicine Stock",
      value: data?.stock || data?.totalStock || 0,
      change: "-2.4%", icon: Package, trend: "down",
    },
    {
      label: "Active Buyers",
      value: data?.buyers || data?.activeBuyers || 0,
      change: "+15.3%", icon: Users, trend: "up",
    },
  ];

  const lowStockItems = data?.lowStockItems || [];

  return (
    <div className={`min-h-screen transition-colors duration-300 ${isDark ? "bg-[#0a0a0a]" : "bg-gray-50"}`}>
      <div className="p-4 sm:p-8">
        <div className="mb-6 sm:mb-8">
          <h2 className={`text-2xl sm:text-3xl font-bold mb-2 ${isDark ? "text-white" : "text-gray-900"}`}>
            Dashboard Overview
          </h2>
          <p className={`text-sm sm:text-base ${isDark ? "text-gray-400" : "text-gray-600"}`}>Welcome back, Distributor!</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat) => (
            <div key={stat.label} className={`rounded-xl p-6 border ${isDark ? "bg-[#1a1a1a] border-gray-800" : "bg-white border-gray-200"}`}>
              <div className="flex items-start justify-between mb-4">
                <div className="p-3 rounded-lg" style={gradientStyle}>
                  <stat.icon className="w-6 h-6 text-white" />
                </div>
                <span className={`text-sm font-semibold ${stat.trend === "up" ? "text-green-500" : "text-red-500"}`}>
                  {stat.change}
                </span>
              </div>
              <h3 className={`text-2xl font-bold mb-1 ${isDark ? "text-white" : "text-gray-900"}`}>{stat.value}</h3>
              <p className={`text-sm ${isDark ? "text-gray-400" : "text-gray-600"}`}>{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* LEFT: Connection Requests */}
          <div className={`rounded-xl border ${isDark ? "bg-[#1a1a1a] border-gray-800" : "bg-white border-gray-200"}`}>
            <div className={`p-6 border-b ${isDark ? "border-gray-700" : "border-gray-200"}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Users className="w-5 h-5 text-blue-500" />
                  <h3 className={`text-xl font-bold ${isDark ? "text-white" : "text-gray-900"}`}>
                    Connection Requests
                  </h3>
                </div>
                {requests.length > 0 && (
                  <span className="px-2 py-0.5 text-xs font-bold bg-blue-100 text-blue-700 rounded-full">
                    {requests.length} pending
                  </span>
                )}
              </div>
            </div>
            <div className="p-6">
              {reqLoading ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="animate-spin text-blue-500" size={28} />
                </div>
              ) : requests.length > 0 ? (
                <div className="space-y-4">
                  {requests.slice(0, 4).map((req) => (
                    <div key={req.id} className={`p-4 rounded-xl border ${isDark ? "bg-[#252525] border-gray-700" : "bg-gray-50 border-gray-100"}`}>
                      {/* Buyer Info */}
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div>
                          <p className={`font-bold text-sm ${isDark ? "text-white" : "text-gray-900"}`}>
                            {req.shop_name}
                          </p>
                          <div className="flex flex-wrap gap-3 mt-1">
                            <span className="flex items-center gap-1 text-xs text-gray-500">
                              <User size={11} /> {req.buyer_name}
                            </span>
                            <span className="flex items-center gap-1 text-xs text-gray-500">
                              <Phone size={11} /> {req.phone}
                            </span>
                            <span className="flex items-center gap-1 text-xs text-gray-500">
                              <MapPin size={11} /> {req.city}
                            </span>
                          </div>
                          <span className="flex items-center gap-1 text-xs text-gray-400 mt-1">
                            <Mail size={11} /> {req.email}
                          </span>
                        </div>
                      </div>
                      {/* Action Buttons */}
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleAction(req.id, "accept")}
                          className="flex items-center gap-1.5 px-4 py-1.5 bg-[#0D4C92] text-white rounded-lg text-xs font-bold hover:bg-[#0a3d75] transition-all"
                        >
                          <Check size={13} /> Accept
                        </button>
                        <button
                          onClick={() => handleAction(req.id, "reject")}
                          className="flex items-center gap-1.5 px-4 py-1.5 bg-red-50 text-red-600 border border-red-100 rounded-lg text-xs font-bold hover:bg-red-100 transition-all"
                        >
                          <X size={13} /> Reject
                        </button>
                      </div>
                    </div>
                  ))}
                  {requests.length > 4 && (
                    <p
                      className="text-xs text-center text-blue-500 cursor-pointer hover:underline"
                      onClick={() => navigate("/distributor/connections")}
                    >
                      +{requests.length - 4} more requests → View all
                    </p>
                  )}
                </div>
              ) : (
                <p className={`text-center py-8 ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                  No pending connection requests
                </p>
              )}
            </div>
          </div>

          {/* RIGHT: Low Stock Alerts */}
          <div className={`rounded-xl border ${isDark ? "bg-[#1a1a1a] border-gray-800" : "bg-white border-gray-200"}`}>
            <div className={`p-6 border-b ${isDark ? "border-gray-700" : "border-gray-200"}`}>
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-red-500" />
                <h3 className={`text-xl font-bold ${isDark ? "text-white" : "text-gray-900"}`}>
                  Low Stock Alerts
                </h3>
              </div>
            </div>
            <div className="p-6">
              {lowStockItems.length > 0 ? (
                <div className="space-y-3">
                  {lowStockItems.map((item) => (
                    <div key={item.id} className={`flex items-center justify-between p-3 rounded-lg ${isDark ? "bg-red-900/20" : "bg-red-50"}`}>
                      <div className="flex items-center gap-3">
                        <AlertCircle className="w-5 h-5 text-red-500" />
                        <div>
                          <p className={`font-medium ${isDark ? "text-white" : "text-gray-900"}`}>{item.name}</p>
                          <p className={`text-sm ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                            {item.brand || item.manufacturer || "Unknown"}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-red-500 font-bold">{item.stock_quantity} units</p>
                        <p className={`text-xs ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                          Min: {item.threshold || 10}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className={`text-center py-8 ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                  No low stock items
                </p>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}