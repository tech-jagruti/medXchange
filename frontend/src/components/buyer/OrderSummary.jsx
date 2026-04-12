import React from 'react';
import { Lock, ShieldCheck, Store, ArrowRight } from 'lucide-react';

const OrderSummary = ({ 
  subtotal = 0, 
  gst = 0, 
  total = 0, 
  onCheckout,
  loading = false,
  itemCount = 0
}) => {
  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 sticky top-6">
      <h2 className="text-lg font-bold text-slate-800 mb-4">Order Summary</h2>

      {/* Items Count */}
      <div className="text-sm text-slate-500 mb-4">
        {itemCount} item{itemCount !== 1 ? 's' : ''} in cart
      </div>

      {/* Price Details */}
      <div className="space-y-3 mb-6">
        <div className="flex justify-between text-sm">
          <span className="text-slate-600">Subtotal</span>
          <span className="font-semibold text-slate-800">₹{subtotal.toFixed(2)}</span>
        </div>
        
        <div className="flex justify-between text-sm">
          <span className="text-slate-600">Estimated GST (12%)</span>
          <span className="font-semibold text-slate-800">₹{gst.toFixed(2)}</span>
        </div>

        {/* Divider */}
        <div className="border-t border-dashed border-slate-200 my-4"></div>

        <div className="flex justify-between items-center">
          <span className="text-base font-bold text-slate-700">Total Payable</span>
          <span className="text-2xl font-black text-[#016B61]">₹{total.toFixed(2)}</span>
        </div>
      </div>

      {/* Checkout Button */}
      <button
        onClick={onCheckout}
        disabled={loading || itemCount === 0}
        className="w-full py-4 bg-[#016B61] text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2 hover:bg-[#01554D] active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-teal-200"
      >
        {loading ? (
          <span>Processing...</span>
        ) : (
          <>
            <ShieldCheck size={18} />
            Proceed to Checkout
            <ArrowRight size={18} />
          </>
        )}
      </button>

      {/* Trust Badges */}
      <div className="mt-6 pt-4 border-t border-slate-100">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Lock size={14} className="text-teal-600" />
            <span>Secure Payment (COD Available)</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <ShieldCheck size={14} className="text-teal-600" />
            <span>Verified Distributors</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Store size={14} className="text-teal-600" />
            <span>Quality Assured Medicines</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderSummary;
