import React from 'react';
import { motion } from 'framer-motion';
import { Pill, Trash2, Building2 } from 'lucide-react';
import QuantitySelector from './QuantitySelector';

const CartItemCard = ({ 
  item, 
  onQuantityChange, 
  onRemove, 
  loading = false 
}) => {
  // ... rest same ...
  const isExpiringSoon = (expiryDate) => {
    if (!expiryDate) return false;
    const expiry = new Date(expiryDate);
    const now = new Date();
    const sixMonthsFromNow = new Date();
    sixMonthsFromNow.setMonth(sixMonthsFromNow.getMonth() + 6);
    return expiry <= sixMonthsFromNow;
  };

  const formatExpiry = (date) => {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  const expiringSoon = isExpiringSoon(item.expiry_date);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 hover:shadow-md transition-all duration-300"
    >
      <div className="flex gap-4">
        {/* Medicine Thumbnail */}
        <div className="w-20 h-20 bg-linear-to-br from-teal-50 to-slate-50 rounded-xl flex items-center justify-center shrink-0">
          <Pill className="text-[#016B61]" size={32} />
        </div>
        
        {/* Medicine Info */}
        <div className="flex-1 min-w-0">
          <div className="flex justify-between items-start gap-2">
            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-lg text-slate-800 truncate">
                {item.medicine_name || item.name}
              </h3>
              <div className="flex items-center gap-1.5 text-sm text-slate-500 mt-1">
                <Building2 size={14} />
                <span className="truncate">{item.distributor_name || item.distributor}</span>
              </div>
            </div>

            {/* Remove Button */}
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => onRemove(item.item_id)}
              disabled={loading}
              className="text-slate-400 hover:text-red-500 p-2 rounded-lg hover:bg-red-50 transition-all disabled:opacity-50"
              title="Remove item"
            >
              <Trash2 size={18} />
            </motion.button>
          </div>

          {/* Pharma Metadata Badges */}
          <div className="flex flex-wrap gap-2 mt-3">
            {item.batch_number && (
              <span className="px-3 py-1 bg-teal-50 text-[#016B61] text-xs font-medium rounded-full">
                Batch: {item.batch_number}
              </span>
            )}
            <span className={`px-3 py-1 text-xs font-medium rounded-full ${
              expiringSoon 
                ? 'bg-amber-100 text-amber-700' 
                : 'bg-slate-100 text-slate-600'
            }`}>
              Exp: {formatExpiry(item.expiry_date)}
            </span>
            {item.brand && (
              <span className="px-3 py-1 bg-purple-50 text-purple-600 text-xs font-medium rounded-full">
                {item.brand}
              </span>
            )}
          </div>

          {/* Price & Quantity Row */}
          <div className="flex items-center justify-between mt-4">
            <div>
              <p className="text-xs text-slate-400 font-medium">Price per unit</p>
              <p className="text-lg font-black text-slate-800">₹{Number(item.price).toFixed(2)}</p>
            </div>

            <div className="flex items-center gap-6">
              <QuantitySelector
                quantity={item.quantity}
                onIncrease={() => onQuantityChange(item.item_id, item.quantity + 1)}
                onDecrease={() => onQuantityChange(item.item_id, item.quantity - 1)}
                maxStock={item.available_stock || 999}
                disabled={loading}
              />

              <div className="text-right min-w-[100px]">
                <p className="text-xs text-slate-400 font-medium">Subtotal</p>
                <p className="text-lg font-black text-[#016B61]">
                  ₹{(Number(item.price) * Number(item.quantity)).toFixed(2)}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default CartItemCard;
