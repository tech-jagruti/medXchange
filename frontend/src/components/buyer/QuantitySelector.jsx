import React from 'react';
import { Plus, Minus } from 'lucide-react';

const QuantitySelector = ({ 
  quantity, 
  onIncrease, 
  onDecrease, 
  maxStock = 999,
  disabled = false 
}) => {
  const isMinDisabled = disabled || quantity <= 1;
  const isMaxDisabled = disabled || quantity >= maxStock;

  return (
    <div className="flex items-center border-2 border-slate-200 rounded-xl overflow-hidden">
      <button
        onClick={onDecrease}
        disabled={isMinDisabled}
        className={`px-3 py-2 flex items-center justify-center transition-all ${
          isMinDisabled 
            ? 'text-slate-300 cursor-not-allowed' 
            : 'text-slate-600 hover:bg-slate-100 active:bg-slate-200'
        }`}
      >
        <Minus size={16} />
      </button>
      
      <div className="w-12 text-center border-x-2 border-slate-200 py-2">
        <span className="font-bold text-slate-800 text-sm">{quantity}</span>
      </div>
      
      <button
        onClick={onIncrease}
        disabled={isMaxDisabled}
        className={`px-3 py-2 flex items-center justify-center transition-all ${
          isMaxDisabled 
            ? 'text-slate-300 cursor-not-allowed' 
            : 'text-[#016B61] hover:bg-teal-50 active:bg-teal-100'
        }`}
      >
        <Plus size={16} />
      </button>
    </div>
  );
};

export default QuantitySelector;
