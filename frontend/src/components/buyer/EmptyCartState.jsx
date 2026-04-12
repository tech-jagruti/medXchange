import React from 'react';
import { ShoppingBag, ArrowRight, Store } from 'lucide-react';

const EmptyCartState = ({ onNavigateToMarketplace }) => {
  return (
    <div className="flex flex-col items-center justify-center py-20 px-4">
      {/* Illustration */}
      <div className="w-32 h-32 bg-linear-to-br from-slate-50 to-teal-50 rounded-full flex items-center justify-center mb-6">
        <ShoppingBag size={48} className="text-slate-300" strokeWidth={1.5} />
      </div>

      {/* Message */}
      <h2 className="text-xl font-bold text-slate-800 mb-2">
        Your procurement cart is empty
      </h2>
      <p className="text-slate-500 text-center max-w-md mb-8">
        Browse verified distributors and stock your pharmacy with quality medicines.
      </p>

      {/* Action Button */}
      <button
        onClick={onNavigateToMarketplace}
        className="px-8 py-3.5 bg-[#016B61] text-white rounded-xl font-bold text-sm flex items-center gap-2 hover:bg-[#01554D] active:scale-[0.98] transition-all shadow-lg shadow-teal-200"
      >
        <Store size={18} />
        Return to Marketplace
        <ArrowRight size={18} />
      </button>
    </div>
  );
};

export default EmptyCartState;
