import React from 'react';
import { AlertTriangle, X, ShoppingCart } from 'lucide-react';

const DistributorModal = ({ 
  isOpen, 
  currentDistributor, 
  newDistributor, 
  onConfirm, 
  onCancel 
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onCancel}
      />
      
      {/* Modal */}
      <div className="relative bg-white rounded-2xl p-6 max-w-md w-full mx-4 shadow-2xl animate-in fade-in zoom-in duration-200">
        {/* Close button */}
        <button 
          onClick={onCancel}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"
        >
          <X size={20} />
        </button>

        {/* Icon */}
        <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <AlertTriangle className="text-amber-600" size={32} />
        </div>

        {/* Content */}
        <h3 className="text-xl font-bold text-slate-800 text-center mb-2">
          Different Distributor
        </h3>
        
        <p className="text-slate-500 text-center mb-6">
          Your cart currently has items from <strong className="text-slate-700">{currentDistributor}</strong>. 
          Would you like to clear your cart and add items from <strong className="text-[#016B61]">{newDistributor}</strong>?
        </p>

        {/* Buttons */}
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 py-3 px-4 border-2 border-slate-200 text-slate-600 font-bold rounded-xl hover:bg-slate-50 transition-all"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 py-3 px-4 bg-[#016B61] text-white font-bold rounded-xl hover:bg-[#01554D] transition-all flex items-center justify-center gap-2"
          >
            <ShoppingCart size={18} />
            Clear & Add
          </button>
        </div>

        <p className="text-xs text-slate-400 text-center mt-4">
          Note: You can only order from one distributor at a time.
        </p>
      </div>
    </div>
  );
};

export default DistributorModal;
