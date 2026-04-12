import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2, Package, ArrowRight, CreditCard } from 'lucide-react';
import { useToast } from '../../hooks/useToast';
import API from '../../api/axiosConfig';
import ConfirmationModal from '../../components/common/ConfirmationModal';

const Oreders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const toast = useToast();

  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [orderToCancel, setOrderToCancel] = useState(null);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await API.get('/buyer/orders');
      const data = res.data?.data || res.data?.orders || res.data || [];
      setOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to fetch orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleCancelTrigger = (orderId) => {
    setOrderToCancel(orderId);
    setIsCancelModalOpen(true);
  };

  const confirmCancel = async () => {
    try {
      setLoading(true);
      await API.put(`/buyer/orders/cancel/${orderToCancel}`);
      toast.success("Order cancelled");
      fetchOrders();
    } catch (err) {
      toast.error(err.response?.data?.error || err.response?.data?.message || 'Failed to cancel order');
    } finally {
      setLoading(false);
      setIsCancelModalOpen(false);
      setOrderToCancel(null);
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'placed':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'processing':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'shipped':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'delivered':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'cancelled':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-[#016B61]" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl p-6">
      <div className="mb-8 flex items-center gap-3">
        <Package className="h-8 w-8 text-[#016B61]" />
        <h1 className="text-3xl font-bold text-gray-900">My Orders</h1>
      </div>

      {orders.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl bg-white p-12 text-center shadow-sm border border-gray-100">
          <Package className="mb-4 h-16 w-16 text-gray-300" />
          <h3 className="text-xl font-medium text-gray-900">No orders yet</h3>
          <p className="mt-2 text-gray-500">You haven't placed any orders.</p>
          <button
            onClick={() => navigate('/buyer/products')}
            className="mt-6 rounded-lg bg-[#016B61] px-6 py-2.5 font-medium text-white transition-colors hover:bg-[#01534b]"
          >
            Start Shopping
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => (
            <div
              key={order.id || order.order_number || Math.random()}
              className="overflow-hidden rounded-2xl bg-white shadow-sm border border-gray-100 transition-all hover:shadow-md cursor-pointer"
              onClick={() => navigate(`/buyer/orders/${order.id}`)}
            >
              <div className="border-b border-gray-50 p-5 sm:p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="flex items-center gap-3">
                      <h2 className="text-lg font-semibold text-gray-900">
                        Order #{order.order_number}
                      </h2>
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getStatusColor(
                          order.status
                        )}`}
                      >
                        {order.status || 'Pending'}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-gray-500">
                      Placed on {formatDate(order.created_at)}
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-sm text-gray-500">Total Amount</p>
                      <p className="text-lg font-bold text-gray-900">
                        ₹{parseFloat(order.total_amount || 0).toLocaleString('en-IN')}
                      </p>
                    </div>
                    <ArrowRight className="h-5 w-5 text-gray-400" />
                  </div>
                </div>
              </div>
              
              <div className="bg-gray-50/50 p-5 sm:p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <span className="font-medium">Distributor:</span>
                    <span>{order.distributor_name || 'N/A'}</span>
                  </div>
                  
                  {order.status?.toLowerCase() === 'placed' && (
                    <div className="flex gap-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCancelTrigger(order.id);
                        }}
                        className="flex items-center justify-center gap-2 rounded-lg bg-red-50 px-4 py-2 text-sm font-medium text-red-700 transition-colors hover:bg-red-100 border border-red-200"
                      >
                        Cancel Order
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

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
};

export default Oreders;