import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Package, Clock, MapPin, CreditCard, Download, Loader2, CheckCircle, Truck, XCircle } from "lucide-react";
import API from "../../api/axiosConfig";
import { useToast } from "../../hooks/useToast";
import ConfirmationModal from "../../components/common/ConfirmationModal";

export default function OrderDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);

  const fetchOrderDetails = async () => {
    try {
      setLoading(true);
      const res = await API.get(`/buyer/orders/${id}`);
      if (res.data.success) {
        setOrder(res.data.data);
      }
    } catch (err) {
      toast.error("Failed to load order details");
      navigate("/buyer/orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrderDetails();
  }, [id]);

  const handleCancelTrigger = () => {
    setIsCancelModalOpen(true);
  };

  const confirmCancel = async () => {
    try {
      const res = await API.put(`/buyer/orders/cancel/${id}`);
      if (res.data.success) {
        toast.success("Order cancelled");
        navigate("/buyer/orders");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Error cancelling order");
    } finally {
      setIsCancelModalOpen(false);
    }
  };

  const handleDownloadInvoice = async () => {
    try {
      // API endpoint as per task description: GET /api/buyer/orders/invoice/:id
      // Current controller has downloadInvoice at GET /api/buyer/orders/:orderId/invoice
      // I will implement the requested route in orderRoutes.js or align them.
      // Let's use the requested route: /buyer/orders/invoice/${id}
      const response = await API.get(`/buyer/orders/invoice/${id}`, {
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Invoice_${order.order_number}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      toast.error("Failed to download invoice");
    }
  };

  if (loading) return (
    <div className="flex h-screen items-center justify-center">
      <Loader2 className="animate-spin text-[#016B61]" size={40} />
    </div>
  );

  if (!order) return null;

  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case 'delivered': return <CheckCircle className="text-green-500" />;
      case 'shipped': return <Truck className="text-purple-500" />;
      case 'cancelled': return <XCircle className="text-red-500" />;
      default: return <Clock className="text-amber-500" />;
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-8">
      <button 
        onClick={() => navigate("/buyer/orders")}
        className="flex items-center gap-2 text-[#016B61] font-bold mb-8 hover:opacity-80 transition-opacity"
      >
        <ArrowLeft size={20} /> Back to Orders
      </button>

      <div className="bg-white rounded-[2rem] shadow-sm border border-slate-100 overflow-hidden mb-8">
        {/* Order Summary Header */}
        <div className="bg-slate-50 p-6 sm:p-8 border-b border-slate-100">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-2xl font-bold text-slate-800">Order #{order.order_number}</h1>
                <div className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-white border shadow-sm">
                  {getStatusIcon(order.status)}
                  {order.status}
                </div>
              </div>
              <p className="text-slate-500 text-sm">Placed on {new Date(order.created_at).toLocaleDateString()} at {new Date(order.created_at).toLocaleTimeString()}</p>
            </div>
            
            <div className="flex gap-3">
              {order.status === 'placed' && (
                <button 
                  onClick={handleCancelTrigger}
                  className="px-6 py-2.5 rounded-xl border border-red-100 text-red-600 font-bold text-sm hover:bg-red-50 transition-all"
                >
                  Cancel Order
                </button>
              )}
              {order.status === 'delivered' && (
                <button 
                  onClick={handleDownloadInvoice}
                  className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#016B61] text-white font-bold text-sm hover:bg-[#01534b] transition-all"
                >
                  <Download size={18} /> Invoice
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Info Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-6 sm:p-8">
          <div className="space-y-6">
            <div>
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Delivery Address</h3>
              <div className="flex items-start gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <MapPin className="text-[#016B61] flex-shrink-0" size={20} />
                <p className="text-slate-700 text-sm leading-relaxed">{order.delivery_address}</p>
              </div>
            </div>
            <div>
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Distributor</h3>
              <div className="flex items-center gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <Package className="text-[#016B61]" size={20} />
                <div>
                  <p className="font-bold text-slate-800 text-sm">{order.distributor_name}</p>
                  <p className="text-slate-500 text-xs">{order.distributor_address}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Payment Summary</h3>
            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 space-y-3">
              <div className="flex justify-between text-sm text-slate-600">
                <span>Subtotal</span>
                <span>₹{Number(order.subtotal).toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-sm text-slate-600">
                <span>GST (12%)</span>
                <span>₹{Number(order.gst_amount).toLocaleString('en-IN')}</span>
              </div>
              <div className="pt-3 border-t border-dashed border-slate-200 flex justify-between items-center mt-3">
                <span className="font-bold text-slate-800">Grand Total</span>
                <span className="text-xl font-bold text-[#016B61]">₹{Number(order.total_amount).toLocaleString('en-IN')}</span>
              </div>
              <div className="flex items-center gap-2 pt-4 text-[10px] font-bold text-[#016B61] uppercase tracking-wider">
                <CreditCard size={14} />
                Cash On Delivery
              </div>
            </div>
          </div>
        </div>

        {/* Items Table */}
        <div className="p-6 sm:p-8">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Order Items</h3>
          <div className="overflow-x-auto rounded-2xl border border-slate-100">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="bg-slate-50 text-slate-500">
                  <th className="px-6 py-4 font-bold uppercase tracking-wider">Medicine</th>
                  <th className="px-6 py-4 font-bold uppercase tracking-wider text-center">Quantity</th>
                  <th className="px-6 py-4 font-bold uppercase tracking-wider text-right">Price</th>
                  <th className="px-6 py-4 font-bold uppercase tracking-wider text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {order.items?.map((item, idx) => (
                  <tr key={idx} className="text-slate-700 hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <p className="font-bold">{item.medicine_name}</p>
                      <p className="text-[10px] text-gray-400 font-medium uppercase">{item.brand}</p>
                    </td>
                    <td className="px-6 py-4 text-center font-medium">{item.quantity}</td>
                    <td className="px-6 py-4 text-right">₹{Number(item.price).toLocaleString()}</td>
                    <td className="px-6 py-4 text-right font-bold text-slate-800">₹{Number(item.total).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <ConfirmationModal 
        isOpen={isCancelModalOpen}
        onClose={() => setIsCancelModalOpen(false)}
        onConfirm={confirmCancel}
        title="Cancel Order?"
        message="Are you sure you want to cancel this order? This action cannot be undone."
        confirmText="Yes, Cancel"
        type="danger"
      />
    </div>
  );
}
