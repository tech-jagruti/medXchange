import React, { useState, useEffect } from 'react';
import { ShoppingCart, Package, TrendingUp, CheckCircle, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import API from '../../api/axiosConfig';

const BuyerDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const themeColor = "#016B61";
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await API.get('/buyer/orders/dashboard-buyer');
        setStats(res.data.data);
      } catch (err) {
        console.error("Dashboard Load Error:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchDashboard();
  }, []);

  if (loading) return (
    <div className="flex justify-center items-center h-screen bg-slate-50">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2" style={{ borderColor: themeColor }}></div>
    </div>
  );

  const getStatusColor = (status) => {
    switch (status) {
      case 'placed': return 'bg-amber-100 text-amber-700';
      case 'processing': return 'bg-blue-100 text-blue-700';
      case 'shipped': return 'bg-purple-100 text-purple-700';
      case 'delivered': return 'bg-green-100 text-green-700';
      case 'cancelled': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="p-4 sm:p-6 bg-slate-50 min-h-screen">
      <div className="max-w-7xl mx-auto space-y-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-800">Dashboard</h1>
          <p className="text-slate-500 mt-1">Welcome back, here's your order overview.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 transition-all hover:shadow-md">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-4 bg-emerald-50 text-[#016B61]">
              <ShoppingCart size={24} />
            </div>
            <h3 className="text-3xl font-bold text-slate-800">{stats?.total_orders || 0}</h3>
            <p className="text-slate-500 font-medium text-sm mt-1">Total Orders</p>
          </div>
          
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 transition-all hover:shadow-md">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-4 bg-amber-50 text-amber-600">
              <Package size={24} />
            </div>
            <h3 className="text-3xl font-bold text-slate-800">{stats?.pending_orders || 0}</h3>
            <p className="text-slate-500 font-medium text-sm mt-1">Pending Orders</p>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 transition-all hover:shadow-md">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-4 bg-green-50 text-green-600">
              <CheckCircle size={24} />
            </div>
            <h3 className="text-3xl font-bold text-slate-800">{stats?.delivered_orders || 0}</h3>
            <p className="text-slate-500 font-medium text-sm mt-1">Delivered Orders</p>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 transition-all hover:shadow-md">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-4 bg-purple-50 text-purple-600">
              <TrendingUp size={24} />
            </div>
            <h3 className="text-3xl font-bold text-slate-800">₹{Number(stats?.total_spent || 0).toLocaleString('en-IN')}</h3>
            <p className="text-slate-500 font-medium text-sm mt-1">Total Spent</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-white">
            <h2 className="text-lg font-bold text-slate-800">Recent Transactions</h2>
            <button onClick={() => navigate('/buyer/orders')} className="text-sm font-semibold text-[#016B61] hover:underline flex items-center">
              View All <ChevronRight size={16} />
            </button>
          </div>
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  <th className="px-6 py-4 text-xs uppercase tracking-wider text-slate-500 font-semibold">Order ID</th>
                  <th className="px-6 py-4 text-xs uppercase tracking-wider text-slate-500 font-semibold">Distributor</th>
                  <th className="px-6 py-4 text-xs uppercase tracking-wider text-slate-500 font-semibold">Date</th>
                  <th className="px-6 py-4 text-xs uppercase tracking-wider text-slate-500 font-semibold">Amount</th>
                  <th className="px-6 py-4 text-xs uppercase tracking-wider text-slate-500 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {stats?.recent_orders?.length > 0 ? (
                  stats.recent_orders.map(order => (
                    <tr 
                      key={order.id} 
                      onClick={() => navigate(`/buyer/orders/${order.id}`)}
                      className="hover:bg-slate-50 transition-colors cursor-pointer group"
                    >
                      <td className="px-6 py-4">
                        <span className="font-mono text-sm font-semibold text-slate-700 group-hover:text-[#016B61]">{order.order_number}</span>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600 font-medium">
                        {order.distributor_name}
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-500">
                        {new Date(order.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                      </td>
                      <td className="px-6 py-4 text-sm font-bold text-slate-800">
                        ₹{Number(order.total_amount).toLocaleString('en-IN')}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${getStatusColor(order.status)}`}>
                          {order.status}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="px-6 py-10 text-center text-slate-500">
                      No recent orders found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile View for Transactions */}
          <div className="md:hidden divide-y divide-slate-100">
            {stats?.recent_orders?.length > 0 ? (
              stats.recent_orders.map(order => (
                <div 
                  key={order.id} 
                  onClick={() => navigate(`/buyer/orders/${order.id}`)}
                  className="p-4 active:bg-slate-50 space-y-3"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">#{order.order_number}</p>
                      <p className="font-bold text-slate-800">{order.distributor_name}</p>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold capitalize ${getStatusColor(order.status)}`}>
                      {order.status}
                    </span>
                  </div>
                  <div className="flex justify-between items-end">
                    <p className="text-xs text-slate-500">
                      {new Date(order.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
                    </p>
                    <p className="font-black text-slate-900 text-base">₹{Number(order.total_amount).toLocaleString('en-IN')}</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-10 text-center text-slate-500 text-sm">
                No recent transactions.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BuyerDashboard;