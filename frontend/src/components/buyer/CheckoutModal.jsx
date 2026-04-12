import React from 'react';
import { X, MapPin, CreditCard, ShoppingBag, Info } from 'lucide-react';

const CheckoutModal = ({ isOpen, onClose, medicine, address, onConfirm, loading }) => {
  if (!isOpen || !medicine) return null;

  const price = Number(medicine.price) || 0;
  const gst = price * 0.18;
  const total = price + gst;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div className="bg-white rounded-[2.5rem] w-full max-w-md overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-300">
        
        {/* Header */}
        <div className="p-6 border-b flex justify-between items-center bg-slate-50/50">
          <h2 className="text-xl font-bold text-slate-800">Checkout Summary</h2>
          <button onClick={onClose} className="p-2 hover:bg-white rounded-full shadow-sm transition-all text-slate-400 hover:text-red-500">
            <X size={20}/>
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Order Details */}
          <div className="space-y-3">
             <div className="flex justify-between items-center bg-[#016B61]/5 p-4 rounded-2xl border border-[#016B61]/10">
                <div className="flex flex-col">
                    <span className="text-[10px] font-bold text-[#016B61] uppercase tracking-wider">Medicine</span>
                    <span className="font-bold text-slate-800">{medicine.name}</span>
                </div>
                <span className="bg-white px-3 py-1 rounded-lg font-bold text-sm shadow-sm">x1</span>
             </div>

             <div className="bg-slate-50 p-4 rounded-2xl space-y-2">
                <div className="flex justify-between text-sm text-slate-500 font-medium">
                    <span>Base Price</span>
                    <span>₹{price.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm text-slate-500 font-medium">
                    <span>GST (18%)</span>
                    <span>₹{gst.toFixed(2)}</span>
                </div>
                <div className="h-px bg-slate-200 my-1"></div>
                <div className="flex justify-between text-lg font-black text-slate-900">
                    <span>Total Amount</span>
                    <span className="text-[#016B61]">₹{total.toFixed(2)}</span>
                </div>
             </div>
          </div>

          {/* Delivery Info */}
          <div className="flex gap-3 items-start p-1">
            <div className="bg-orange-100 p-2.5 rounded-xl text-orange-600 shadow-sm shadow-orange-100">
                <MapPin size={20}/>
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Delivery Address</p>
              <p className="text-sm text-slate-600 font-medium leading-relaxed">{address}</p>
            </div>
          </div>

          {/* Payment Method */}
          <div className="flex gap-3 items-center bg-blue-50/80 p-4 rounded-2xl border border-blue-100 text-blue-700">
            <CreditCard size={18}/>
            <div className="flex flex-col">
                <span className="text-[10px] font-black uppercase tracking-widest">Payment Method</span>
                <span className="text-xs font-bold">Cash on Delivery (COD)</span>
            </div>
          </div>

          {/* Action Button */}
          <button 
            onClick={onConfirm}
            disabled={loading}
            className="w-full py-4 bg-[#016B61] text-white rounded-[1.5rem] font-bold text-sm flex items-center justify-center gap-2 hover:bg-[#01524a] transition-all active:scale-[0.98] shadow-lg shadow-[#016B61]/20 disabled:opacity-50"
          >
            {loading ? (
              <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
            ) : (
              <><ShoppingBag size={18}/> Confirm & Place Order</>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CheckoutModal;