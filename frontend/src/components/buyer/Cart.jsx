import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShoppingCart, Trash2, Minus, Plus, Shield, BadgeCheck, ArrowRight, Package, CheckCircle, AlertCircle } from 'lucide-react';
import API from '../../api/axiosConfig';
import AddressModal from './AddressModal';
import { useToast } from '../../hooks/useToast';


const OrderSummary = ({ subtotal, gst, total, onCheckout, loading, itemCount }) => (
  <div className="bg-white rounded-2xl shadow-sm p-6 sticky top-6">
    <h2 className="text-xl font-bold text-slate-800 mb-6">Order Summary</h2>
    <div className="space-y-3 mb-6">
      <div className="flex justify-between items-center">
        <span className="text-slate-500 font-medium">Subtotal ({itemCount} items)</span>
        <span className="font-bold text-slate-800">₹{subtotal.toFixed(2)}</span>
      </div>
      <div className="flex justify-between items-center">
        <span className="text-slate-500 font-medium">GST (18%)</span>
        <span className="font-bold text-slate-800">₹{gst.toFixed(2)}</span>
      </div>
      <div className="h-px bg-slate-100 my-4"></div>
      <div className="flex justify-between items-center">
        <span className="font-bold text-slate-800 text-lg">Total Payable</span>
        <span className="font-black text-2xl text-teal-700">₹{total.toFixed(2)}</span>
      </div>
    </div>
    <button
      onClick={onCheckout}
      disabled={loading || itemCount === 0}
      className="w-full py-4 bg-teal-700 text-white font-bold rounded-xl hover:bg-teal-800 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {loading ? <span>Processing...</span> : (<>Proceed to Checkout <ArrowRight size={20} /></>)}
    </button>
    <div className="mt-4 pt-4 border-t border-slate-100">
      <div className="flex flex-wrap justify-center gap-3 text-xs text-slate-500">
        <span className="flex items-center gap-1"><Shield size={14} className="text-teal-600" /> Secure COD</span>
        <span className="flex items-center gap-1"><BadgeCheck size={14} className="text-teal-600" /> Verified Distributor</span>
      </div>
    </div>
  </div>
);

const EmptyCartState = ({ onReturnToMarketplace }) => (
  <div className="flex flex-col items-center justify-center py-20">
    <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mb-6">
      <ShoppingCart size={40} className="text-slate-200" />
    </div>
    <h2 className="text-2xl font-bold text-slate-800 mb-2">Your procurement cart is empty</h2>
    <p className="text-slate-500 mb-8">Start adding medicines from our marketplace</p>
    <button
      onClick={onReturnToMarketplace}
      className="px-8 py-4 bg-teal-700 text-white font-bold rounded-xl hover:bg-teal-800 transition-all flex items-center gap-2"
    >
      Return to Marketplace
    </button>
  </div>
);

const CartItemCard = ({ item, onQuantityChange, onRemove, processing }) => {
  const isNearExpiry = (expiryDate) => {
    if (!expiryDate) return false;
    const expiry = new Date(expiryDate);
    const now = new Date();
    const monthsDiff = (expiry.getFullYear() - now.getFullYear()) * 12 + (expiry.getMonth() - now.getMonth());
    return monthsDiff <= 6;
  };

  const formatExpiry = (date) => {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
  };

  const price = Number(item.price || item.price_snapshot || 0);
  const quantity = Number(item.quantity || 0);
  const subtotal = price * quantity;

  return (
    <div className="bg-white rounded-2xl shadow-sm p-6">
      <div className="flex items-start gap-4">
        <div className="w-14 h-14 bg-slate-50 rounded-xl flex items-center justify-center shrink-0">
          <Package size={24} className="text-teal-700" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <h3 className="font-bold text-slate-800 text-lg truncate">{item.medicine_name}</h3>
              <p className="text-sm text-slate-500 truncate">{item.distributor_name || item.distributor || 'Unknown Distributor'}</p>
            </div>
            <p className="font-black text-xl text-slate-900 shrink-0">₹{price.toFixed(2)}</p>
          </div>
          <div className="flex flex-wrap gap-2 mt-3">
            <span className="px-3 py-1 bg-teal-50 text-teal-700 text-xs font-medium rounded-full">
              Batch: {item.batch_number || 'N/A'}
            </span>
            <span className={`px-3 py-1 text-xs font-medium rounded-full ${
              isNearExpiry(item.expiry_date) ? 'bg-amber-50 text-amber-700' : 'bg-slate-100 text-slate-600'
            }`}>
              Exp: {formatExpiry(item.expiry_date)}
            </span>
          </div>
        </div>
      </div>
      <div className="flex items-center justify-between mt-6 pt-4 border-t border-slate-100">
        <div className="flex items-center gap-3">
          <button
            onClick={() => onQuantityChange(item.item_id, quantity - 1)}
            disabled={processing}
            className="w-9 h-9 rounded-lg border-2 border-slate-200 flex items-center justify-center text-slate-600 hover:border-teal-700 hover:text-teal-700 transition-all disabled:opacity-50"
          >
            <Minus size={14} />
          </button>
          <span className="w-10 text-center font-bold text-slate-800 text-lg">{quantity}</span>
          <button
            onClick={() => onQuantityChange(item.item_id, quantity + 1)}
            disabled={processing}
            className="w-9 h-9 rounded-lg border-2 border-slate-200 flex items-center justify-center text-slate-600 hover:border-teal-700 hover:text-teal-700 transition-all disabled:opacity-50"
          >
            <Plus size={14} />
          </button>
        </div>
        <div className="flex items-center gap-6">
          <div className="text-right">
            <p className="text-xs text-slate-400 font-medium uppercase">Subtotal</p>
            <p className="font-bold text-lg text-slate-800">₹{subtotal.toFixed(2)}</p>
          </div>
          <button
            onClick={() => onRemove(item.item_id)}
            disabled={processing}
            className="p-2.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
          >
            <Trash2 size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

// ============================================
// MAIN CART COMPONENT
// ============================================
const Cart = () => {
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);
  const [showAddressModal, setShowAddressModal] = useState(false);
  const toast = useToast();

  const fetchCart = useCallback(async () => {
    try {
      setLoading(true);
      const res = await API.get('/buyer/cart');
      if (res.data.success) {
        setCartItems(res.data.data || []);
      } else {
        setCartItems([]);
      }
    } catch (err) {
      console.error("Fetch Cart Error:", err);
      setCartItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const calculateTotals = useCallback(() => {
    const subtotal = cartItems.reduce((sum, item) => {
      const price = Number(item.price || item.price_snapshot || 0);
      const quantity = Number(item.quantity || 0);
      return sum + (price * quantity);
    }, 0);
    const gst = subtotal * 0.18;
    const total = subtotal + gst;
    return { subtotal, gst, total };
  }, [cartItems]);

  const { subtotal, gst, total } = calculateTotals();

  const distributorName = cartItems.length > 0
    ? (cartItems[0].distributor_name || cartItems[0].distributor || 'Unknown Distributor')
    : null;

  const handleQuantityChange = async (itemId, newQuantity) => {
    if (newQuantity < 1) return;
    try {
      setProcessingId(itemId);
      await API.put('/buyer/cart/update', { item_id: itemId, quantity: newQuantity });
      await fetchCart();
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to update quantity");
    } finally {
      setProcessingId(null);
    }
  };

  const handleRemoveItem = async (itemId) => {
    try {
      setProcessingId(itemId);
      await API.delete(`/buyer/cart/remove/${itemId}`);
      await fetchCart();
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to remove item");
    } finally {
      setProcessingId(null);
    }
  };

  const handleOrderPlaced = (orderNumber) => {
    setShowAddressModal(false);
    toast.success(`Order placed successfully! Order Number: ${orderNumber}`);
    setTimeout(() => navigate('/buyer/orders'), 2000);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-teal-700 mb-4"></div>
        <p className="font-bold text-teal-700">Loading cart...</p>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="max-w-2xl mx-auto p-8">
        <EmptyCartState onReturnToMarketplace={() => navigate('/buyer/medicines')} />
      </div>
    );
  }

  return (
    <>
      <div className="max-w-6xl mx-auto p-6">

        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-800">Shopping Cart</h1>
          <p className="text-slate-500 mt-1">{cartItems.length} item{cartItems.length !== 1 ? 's' : ''} in your cart</p>
        </div>

        {distributorName && (
          <div className="bg-teal-50 border border-teal-100 rounded-xl p-4 mb-6">
            <p className="text-teal-800 font-medium">
              <span className="font-semibold">Ordering from:</span> {distributorName}
            </p>
          </div>
        )}

        <div className="flex flex-col lg:flex-row gap-8">
          <div className="flex-1 lg:w-[70%] space-y-4">
            {cartItems.map((item) => (
              <CartItemCard
                key={item.item_id}
                item={item}
                onQuantityChange={handleQuantityChange}
                onRemove={handleRemoveItem}
                processing={processingId === item.item_id}
              />
            ))}
          </div>

          <div className="lg:w-[30%]">
            <OrderSummary
              subtotal={subtotal}
              gst={gst}
              total={total}
              onCheckout={() => setShowAddressModal(true)}
              loading={false}
              itemCount={cartItems.length}
            />
          </div>
        </div>
      </div>

      {/* ✅ FIX: Modal top-level pe — kisi div ke andar nahi */}
      {showAddressModal && (
        <AddressModal
          isOpen={showAddressModal}
          onClose={() => setShowAddressModal(false)}
          onOrderPlaced={handleOrderPlaced}
        />
      )}
    </>
  );
};

export default Cart;