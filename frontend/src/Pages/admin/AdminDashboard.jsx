import React, { useState, useEffect } from 'react';
import API from '../../api/axiosConfig';
import { useNavigate } from 'react-router-dom'; 
import { Users, Store, Package, ShoppingCart, IndianRupee, Loader2, CheckCircle } from 'lucide-react';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate(); 

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const token = localStorage.getItem('adminToken');
        const res = await API.get('/admin/stats');

        setStats(res.data);
      } catch (err) {
        console.error("Fetch Error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const getRoleCount = (roleName) => {
    if (!stats || !stats.users) return 0;
    const found = stats.users.find(u => u.role === roleName);
    return found ? found.count : 0;
  };

  const getTotalUsers = () => {
    if (!stats || !stats.users) return 0;
    return stats.users.reduce((sum, u) => sum + u.count, 0);
  };

  const formatINR = (value) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(value || 0);
  };

  if (loading) return (
    <div className="flex justify-center items-center h-64">
      <Loader2 className="animate-spin text-rose-600" size={40} />
    </div>
  );

  const cards = [
    { label: "Total Users", value: getTotalUsers(), icon: Users, color: "text-rose-600", bg: "bg-rose-50" },
    { label: "Distributors", value: getRoleCount('distributor'), icon: Store, color: "text-red-600", bg: "bg-red-50" },
    { label: "Pending Approvals", value: stats?.pendingApprovals || 0, icon: CheckCircle, color: "text-orange-600", bg: "bg-orange-50" },
    { label: "Buyers", value: getRoleCount('buyer'), icon: ShoppingCart, color: "text-pink-600", bg: "bg-pink-50" },
    { label: "Total Revenue", value: formatINR(stats?.revenue || 0), icon: IndianRupee, color: "text-rose-600", bg: "bg-rose-50" },
  ];

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-6 text-gray-800">Dashboard Overview</h1>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 sm:gap-6">
        {cards.map((card, i) => (
          <div key={i} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-all">
            <div className={`w-12 h-12 ${card.bg} ${card.color} rounded-xl flex items-center justify-center mb-4`}>
              <card.icon size={24} />
            </div>
            <p className="text-gray-500 text-sm font-medium">{card.label}</p>
            <h3 className="text-2xl font-bold mt-1 text-gray-800">
              {card.value}
            </h3>
          </div>
        ))}
      </div>

      {/* Pending Approvals Warning Banner */}
      {stats?.pendingApprovals > 0 && (
        <div className="mt-8 p-4 bg-orange-50 border border-orange-200 rounded-xl flex items-center justify-between">
          <p className="text-orange-700 font-medium">
            Attention: You have {stats.pendingApprovals} distributor registration requests pending!
          </p>
          <button 
            onClick={() => navigate('/admin/users')} 
            className="bg-orange-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-orange-700 transition-colors shadow-sm font-semibold"
          >
            Review Now
          </button>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;