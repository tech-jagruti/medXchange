import React, { useState, useEffect, useContext, useMemo } from 'react';
import API from '../../api/axiosConfig';
import { useToast } from '../../hooks/useToast';
import { DistThemeContext } from '../../layouts/DistributorLayout';
import { 
  Download, Search, ArrowUpRight, Check, X, Truck, Loader2, PackageX, 
  MapPin, Clock, CreditCard, IndianRupee, Package, XCircle
} from 'lucide-react';

const DistOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modal State
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const toast = useToast();
  
  const { isDark } = useContext(DistThemeContext);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await API.get('/distributor/orders');
      const ordersData = res.data.data || res.data || [];
      setOrders(Array.isArray(ordersData) ? ordersData : []);
    } catch (err) {
      console.error('Error fetching orders:', err);
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleStatusUpdate = async (orderId, newStatus) => {
    try {
      await API.patch(`/distributor/orders/${orderId}/status`, { status: newStatus });
      toast.success(`Order marked as ${newStatus}`);
      fetchOrders();
      if(selectedOrder && selectedOrder.id === orderId) {
        setSelectedOrder({...selectedOrder, status: newStatus});
      }
    } catch (err) {
      try {
        await API.put(`/distributor/orders/${orderId}/status`, { status: newStatus });
        toast.success(`Order marked as ${newStatus}`);
        fetchOrders();
        if(selectedOrder && selectedOrder.id === orderId) {
            setSelectedOrder({...selectedOrder, status: newStatus});
        }
      } catch (err2) {
        toast.error(err2.response?.data?.error || "Status update failed");
      }
    }
  };

  const fetchOrderDetails = async (orderId) => {
    try {
      setLoadingDetails(true);
      const res = await API.get(`/distributor/orders/${orderId}`);
      if (res.data.success) {
        setSelectedOrder(res.data.data);
      }
    } catch (err) {
      toast.error("Failed to fetch order details");
    } finally {
      setLoadingDetails(false);
    }
  };

  const exportToCSV = () => {
    if (orders.length === 0) {
      toast.error("No data to export");
      return;
    }
    const headers = ["Order Number", "Buyer", "Date", "Total", "Status"];
    const csvRows = orders.map(order => [
      `#${order.order_number}`,
      order.shop_name || order.buyer_name,
      new Date(order.created_at).toLocaleDateString('en-GB'),
      `${Number(order.total_amount).toFixed(2)}`,
      order.status.toUpperCase()
    ]);
    const csvContent = [
      headers.join(","),
      ...csvRows.map(row => row.join(","))
    ].join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "orders_export.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("CSV exported!");
  };

  const tabs = ['All', 'Placed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

  const filteredOrders = useMemo(() => {
    return orders.filter(order => {
      const matchesTab = activeTab === 'all' || order.status?.toLowerCase() === activeTab.toLowerCase();
      const query = searchQuery.toLowerCase();
      const matchesSearch =
        order.order_number?.toLowerCase().includes(query) ||
        order.buyer_name?.toLowerCase().includes(query) ||
        order.shop_name?.toLowerCase().includes(query);
      return matchesTab && matchesSearch;
    });
  }, [orders, activeTab, searchQuery]);

  const getStatusBadge = (status) => {
    const base = "px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider flex items-center gap-1 w-fit";
    switch (status?.toLowerCase()) {
      case 'placed': return <span className={`${base} bg-amber-100 text-amber-700`}><Clock size={12}/> Placed</span>;
      case 'processing': return <span className={`${base} bg-orange-100 text-orange-700`}><Package size={12}/> Processing</span>;
      case 'shipped': return <span className={`${base} bg-purple-100 text-purple-700`}><Truck size={12}/> Shipped</span>;
      case 'delivered': return <span className={`${base} bg-green-100 text-green-700`}><Check size={12}/> Delivered</span>;
      case 'cancelled': return <span className={`${base} bg-red-100 text-red-700`}><XCircle size={12}/> Cancelled</span>;
      default: return <span className={`${base} bg-gray-100 text-gray-700`}>{status}</span>;
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <Loader2 className="animate-spin text-[#0D4C92]" size={48} />
        <p className={`font-medium ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Loading orders...</p>
      </div>
    );
  }

  return (
    <div className={`p-4 sm:p-8 min-h-screen transition-colors duration-300 ${isDark ? 'bg-[#121212] text-white' : 'bg-gray-50 text-gray-900'} relative`}>
      <div className="max-w-7xl mx-auto space-y-8">

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="text-center md:text-left">
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">Orders Management</h1>
            <p className={`mt-2 text-sm md:text-lg ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
              Track and manage all your incoming orders
            </p>
          </div>
          <button
            onClick={exportToCSV}
            className="flex items-center justify-center gap-2 px-6 py-3 bg-[#0D4C92] text-white rounded-xl font-bold hover:bg-[#0a3d75] transition-all shadow-lg active:scale-95 whitespace-nowrap"
          >
            <Download size={20} />
            Export Data
          </button>
        </div>

        {/* Filters & Search */}
        <div className={`p-4 rounded-2xl border ${isDark ? 'bg-[#1e1e1e] border-gray-800' : 'bg-white border-gray-100'} shadow-sm`}>
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2 justify-center lg:justify-start">
              {tabs.map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab.toLowerCase())}
                  className={`px-4 sm:px-5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                    activeTab === tab.toLowerCase()
                      ? 'bg-[#0D4C92] text-white'
                      : isDark ? 'text-gray-400 hover:bg-gray-800' : 'text-gray-500 hover:bg-gray-100'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
            <div className="relative group">
              <Search className={`absolute left-4 top-1/2 -translate-y-1/2 ${isDark ? 'text-gray-600' : 'text-gray-400'}`} size={18} />
              <input
                type="text"
                placeholder="Search by Order ID or Buyer..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`w-full lg:w-80 pl-12 pr-4 py-3 rounded-xl text-sm font-medium border outline-none transition-all ${
                  isDark
                    ? 'bg-[#121212] border-gray-800 focus:border-gray-500 text-white'
                    : 'bg-gray-50 border-gray-200 focus:border-[#0D4C92] text-gray-900'
                }`}
              />
            </div>
          </div>
        </div>

        {/* List/Table Container */}
        <div className={`overflow-hidden rounded-2xl border ${isDark ? 'bg-[#1e1e1e] border-gray-800' : 'bg-white border-gray-100'} shadow-sm`}>
          
          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className={`${isDark ? 'bg-[#252525] border-gray-800' : 'bg-gray-50 border-gray-100'} border-b`}>
                  <th className="px-6 py-5 text-[11px] font-black uppercase tracking-widest text-gray-400">Order Number</th>
                  <th className="px-6 py-5 text-[11px] font-black uppercase tracking-widest text-gray-400">Buyer</th>
                  <th className="px-6 py-5 text-[11px] font-black uppercase tracking-widest text-gray-400">Date</th>
                  <th className="px-6 py-5 text-[11px] font-black uppercase tracking-widest text-gray-400">Total</th>
                  <th className="px-6 py-5 text-[11px] font-black uppercase tracking-widest text-gray-400">Status</th>
                  <th className="px-6 py-5 text-[11px] font-black uppercase tracking-widest text-gray-400 text-center">Quick Action</th>
                </tr>
              </thead>
              <tbody className={`divide-y ${isDark ? 'divide-gray-800' : 'divide-gray-100'}`}>
                {filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-6 py-20 text-center">
                      <div className="flex flex-col items-center gap-4 text-gray-400">
                        <PackageX size={64} className="opacity-20" />
                        <span className="text-lg font-bold">No orders found</span>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredOrders.map((order) => (
                    <tr 
                      key={order.id} 
                      onClick={() => fetchOrderDetails(order.id)}
                      className={`group transition-colors cursor-pointer ${isDark ? 'hover:bg-[#252525]' : 'hover:bg-gray-50/50'}`}
                    >
                      <td className="px-6 py-5">
                        <span className="flex items-center gap-2 text-[#0D4C92] font-bold">
                          #{order.order_number}
                          <ArrowUpRight size={14} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                        </span>
                      </td>
                      <td className="px-6 py-5">
                        <div className="flex flex-col">
                          <span className="font-bold">{order.shop_name || "Direct Buyer"}</span>
                          <span className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{order.buyer_name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-5 text-sm font-medium">
                        {new Date(order.created_at).toLocaleDateString('en-GB')}
                      </td>
                      <td className="px-6 py-5">
                        <span className="text-green-600 font-black text-lg">
                          ₹{Number(order.total_amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </span>
                      </td>
                      <td className="px-6 py-5">
                        {getStatusBadge(order.status)}
                      </td>
                      <td className="px-6 py-5 text-center" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-center gap-2">
                          <QuickActionButtons order={order} handleStatusUpdate={handleStatusUpdate} />
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile Card View */}
          <div className="md:hidden divide-y divide-gray-100">
            {filteredOrders.length === 0 ? (
              <div className="px-6 py-20 text-center">
                <div className="flex flex-col items-center gap-4 text-gray-400">
                  <PackageX size={64} className="opacity-20" />
                  <span className="text-lg font-bold">No orders found</span>
                </div>
              </div>
            ) : (
              filteredOrders.map((order) => (
                <div 
                  key={order.id}
                  onClick={() => fetchOrderDetails(order.id)}
                  className={`p-4 space-y-4 active:bg-gray-50 ${isDark ? 'active:bg-[#252525]' : ''}`}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[#0D4C92] font-black text-sm">#{order.order_number}</span>
                      <h4 className="font-bold text-base mt-1 leading-tight">{order.shop_name || "Direct Buyer"}</h4>
                      <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{order.buyer_name}</p>
                    </div>
                    {getStatusBadge(order.status)}
                  </div>
                  
                  <div className="flex justify-between items-end">
                    <div className="space-y-1">
                      <p className={`text-[10px] font-bold uppercase tracking-widest ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>Order Date</p>
                      <p className="text-xs font-semibold">{new Date(order.created_at).toLocaleDateString('en-GB')}</p>
                    </div>
                    <div className="text-right space-y-1">
                      <p className={`text-[10px] font-bold uppercase tracking-widest ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>Amount</p>
                      <p className="text-lg font-black text-green-600">₹{Number(order.total_amount).toLocaleString('en-IN')}</p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-dashed border-gray-200" onClick={(e) => e.stopPropagation()}>
                    <div className="flex gap-2">
                      <QuickActionButtons order={order} handleStatusUpdate={handleStatusUpdate} isFullWidth />
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Order Details Modal Overlay */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setSelectedOrder(null)}>
          <div 
            onClick={(e) => e.stopPropagation()} 
            className={`w-full max-w-4xl overflow-hidden rounded-3xl shadow-2xl transition-all ${isDark ? 'bg-[#1e1e1e] text-white' : 'bg-white text-gray-800'}`}
          >
            {/* Modal Header */}
            <div className={`px-4 sm:px-8 py-4 sm:py-6 border-b flex justify-between items-center sticky top-0 z-10 ${isDark ? 'border-gray-800 bg-[#252525]' : 'border-gray-100 bg-gray-50'}`}>
              <div>
                <h2 className="text-xl sm:text-2xl font-black">Order #{selectedOrder.order_number}</h2>
                <p className={`text-[10px] sm:text-sm mt-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                  Placed on {new Date(selectedOrder.created_at).toLocaleString()}
                </p>
              </div>
              <div className="flex items-center gap-2 sm:gap-4">
                <div className="hidden sm:block">{getStatusBadge(selectedOrder.status)}</div>
                <button 
                  onClick={() => setSelectedOrder(null)}
                  className={`p-2 rounded-full transition-colors ${isDark ? 'hover:bg-gray-800 text-gray-400 hover:text-white' : 'hover:bg-gray-200 text-gray-500 hover:text-gray-900'}`}
                >
                  <X size={24} />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-4 sm:p-8 max-h-[calc(100vh-80px)] sm:max-h-[70vh] overflow-y-auto custom-scrollbar">
              
              <div className="sm:hidden mb-4">{getStatusBadge(selectedOrder.status)}</div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-8 mb-8">
                {/* Buyer Info */}
                <div className={`p-4 sm:p-6 rounded-2xl border ${isDark ? 'bg-[#121212] border-gray-800' : 'bg-[#f8faff] border-blue-100'}`}>
                  <h3 className="text-xs font-black uppercase tracking-widest text-[#0D4C92] mb-4">Buyer Information</h3>
                  <div className="space-y-3">
                    <p className="font-bold text-base sm:text-lg">{selectedOrder.shop_name}</p>
                    <p className={`text-xs sm:text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>{selectedOrder.buyer_name} ({selectedOrder.buyer_email})</p>
                    <p className={`text-xs sm:text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>+91 {selectedOrder.buyer_phone}</p>
                    <div className="flex items-start gap-2 mt-4 pt-4 border-t border-dashed border-gray-200/50">
                      <MapPin size={18} className="text-[#0D4C92] flex-shrink-0 mt-0.5" />
                      <p className={`text-xs sm:text-sm leading-relaxed ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                        {selectedOrder.delivery_address || `${selectedOrder.buyer_address}, ${selectedOrder.city}, ${selectedOrder.state} - ${selectedOrder.pincode}`}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Payment Summary */}
                <div className={`p-4 sm:p-6 rounded-2xl border ${isDark ? 'bg-[#121212] border-gray-800' : 'bg-[#fffcf8] border-orange-100'}`}>
                  <h3 className="text-xs font-black uppercase tracking-widest text-[#d97706] mb-4">Payment Summary</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between text-xs sm:text-sm">
                      <span className={isDark ? 'text-gray-400' : 'text-gray-600'}>Subtotal</span>
                      <span className="font-semibold">₹{Number(selectedOrder.subtotal).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                    </div>
                    <div className="flex justify-between text-xs sm:text-sm">
                      <span className={isDark ? 'text-gray-400' : 'text-gray-600'}>GST (18%)</span>
                      <span className="font-semibold">₹{Number(selectedOrder.gst_amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                    </div>
                    <div className={`pt-3 mt-3 border-t border-dashed ${isDark ? 'border-gray-700' : 'border-orange-200'} flex justify-between items-center`}>
                      <span className="font-black text-base sm:text-lg">Grand Total</span>
                      <span className="font-black text-xl sm:text-2xl text-orange-600">₹{Number(selectedOrder.total_amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 mt-6 p-3 rounded-xl bg-orange-100/50 text-orange-700 text-[10px] sm:text-xs font-bold uppercase">
                    <CreditCard size={14} /> Cash / Pay On Delivery
                  </div>
                </div>
              </div>

              {/* Items List */}
              <div>
                <h3 className={`text-xs font-black uppercase tracking-widest mb-4 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Order Items</h3>
                
                {/* Desktop Items Table */}
                <div className={`hidden sm:block rounded-xl overflow-hidden border ${isDark ? 'border-gray-800' : 'border-gray-200'}`}>
                  <table className="w-full text-left text-sm">
                    <thead className={isDark ? 'bg-[#252525]' : 'bg-gray-50'}>
                      <tr>
                        <th className="px-6 py-4 font-bold text-gray-500 uppercase">Medicine</th>
                        <th className="px-6 py-4 font-bold text-gray-500 uppercase text-center">Quantity</th>
                        <th className="px-6 py-4 font-bold text-gray-500 uppercase text-right">Price</th>
                        <th className="px-6 py-4 font-bold text-gray-500 uppercase text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody className={`divide-y items-center ${isDark ? 'divide-gray-800' : 'divide-gray-100'}`}>
                      {selectedOrder.items?.map((item, idx) => (
                        <tr key={idx} className={isDark ? 'bg-[#1e1e1e]' : 'bg-white'}>
                          <td className="px-6 py-4">
                            <p className="font-bold text-base">{item.medicine_name}</p>
                            <p className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">{item.brand || 'Generic'}</p>
                          </td>
                          <td className="px-6 py-4 text-center">
                            <span className="px-3 py-1 rounded-md bg-gray-100 text-gray-800 font-bold">{item.quantity}</span>
                          </td>
                          <td className="px-6 py-4 text-right font-medium">₹{Number(item.price).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                          <td className="px-6 py-4 text-right">
                            <span className="font-black text-rose-600 text-base">₹{Number(item.total).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Mobile Items List */}
                <div className="sm:hidden space-y-3">
                  {selectedOrder.items?.map((item, idx) => (
                    <div key={idx} className={`p-4 rounded-xl border ${isDark ? 'bg-[#121212] border-gray-800' : 'bg-gray-50 border-gray-100'} space-y-3`}>
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-bold text-sm">{item.medicine_name}</p>
                          <p className="text-[10px] text-gray-400 uppercase font-black">{item.brand || 'Generic'}</p>
                        </div>
                        <span className="px-2 py-0.5 rounded bg-white border border-gray-200 text-xs font-bold text-gray-700">x{item.quantity}</span>
                      </div>
                      <div className="flex justify-between items-end pt-2 border-t border-dashed border-gray-200">
                        <p className="text-[10px] text-gray-400 font-bold uppercase">Unit Price: ₹{item.price}</p>
                        <p className="text-sm font-black text-rose-600">₹{Number(item.total).toLocaleString('en-IN')}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const QuickActionButtons = ({ order, handleStatusUpdate, isFullWidth = false }) => {
  const btnClass = `flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${isFullWidth ? 'flex-1 py-2.5' : ''}`;
  
  if (order.status === 'placed') {
    return (
      <button
        onClick={(e) => { e.stopPropagation(); handleStatusUpdate(order.id, 'processing'); }}
        className={`${btnClass} bg-green-500 text-white hover:bg-green-600`}
      >
        <Check size={14} /> Accept Order
      </button>
    );
  }
  
  if (order.status === 'processing') {
    return (
      <button
        onClick={(e) => { e.stopPropagation(); handleStatusUpdate(order.id, 'shipped'); }}
        className={`${btnClass} bg-purple-600 text-white hover:bg-purple-700`}
      >
        <Truck size={14} /> Mark as Shipped
      </button>
    );
  }
  
  if (order.status === 'shipped') {
    return (
      <button
        onClick={(e) => { e.stopPropagation(); handleStatusUpdate(order.id, 'delivered'); }}
        className={`${btnClass} bg-[#0D4C92] text-white hover:bg-[#0a3d75]`}
      >
        <Package size={14} /> Mark as Delivered
      </button>
    );
  }
  
  return <span className="text-xs font-bold text-gray-400 italic w-full text-center">No actions available</span>;
};

export default DistOrders;