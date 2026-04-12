import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import API from '../../api/axiosConfig';
import { X, MapPin, Plus, Check, Loader2 } from 'lucide-react';
import { useToast } from '../../hooks/useToast';

const AddressModal = ({ isOpen, onClose, onOrderPlaced }) => {
  // ... state rest same ...
  const toast = useToast();
  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newAddress, setNewAddress] = useState({
    address_line: '', city: '', state: '', pincode: ''
  });
  const [loading, setLoading] = useState(false);
  const [savingAddress, setSavingAddress] = useState(false);
  const [placingOrder, setPlacingOrder] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchAddresses();
      setShowAddForm(false);
      setNewAddress({ address_line: '', city: '', state: '', pincode: '' });
    }
  }, [isOpen]);

  const fetchAddresses = async () => {
    try {
      setLoading(true);
      const res = await API.get('/buyer/orders/addresses');
      if (res.data.success) {
        setAddresses(res.data.data || []);
        const defaultAddr = res.data.data.find(addr => addr.is_default);
        if (defaultAddr) setSelectedAddressId(defaultAddr.id);
      } else {
        setAddresses([]);
      }
    } catch (err) {
      console.error("Address fetch error:", err);
      toast.error('Failed to load addresses');
      setAddresses([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveNewAddress = async () => {
    if (!newAddress.address_line?.trim() || !newAddress.city?.trim() || !newAddress.state?.trim() || !newAddress.pincode?.trim()) {
      toast.error('Please fill all address fields');
      return;
    }
    try {
      setSavingAddress(true);
      const res = await API.post('/buyer/addresses/add', {
        address_line: newAddress.address_line.trim(),
        city: newAddress.city.trim(),
        state: newAddress.state.trim(),
        pincode: newAddress.pincode.trim(),
        is_default: addresses.length === 0
      });
      if (res.data.success) {
        toast.success('Address saved successfully');
        setShowAddForm(false);
        setNewAddress({ address_line: '', city: '', state: '', pincode: '' });
        await fetchAddresses();
        if (res.data.data?.id) setSelectedAddressId(res.data.data.id);
      }
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to save address');
    } finally {
      setSavingAddress(false);
    }
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddressId) {
      toast.error('Please select a delivery address');
      return;
    }
    try {
      setPlacingOrder(true);
      const res = await API.post('/buyer/orders/place', { address_id: selectedAddressId });
      if (res.data.success) {
        toast.success(`Order placed! #${res.data.order_number}`);
        onOrderPlaced?.(res.data.order_number);
        onClose();
      }
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to place order');
    } finally {
      setPlacingOrder(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 flex items-center justify-center p-4 z-50">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm"
          />
          
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="bg-white rounded-[2.5rem] max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl relative mx-4 z-10"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="p-8 border-b border-slate-200 sticky top-0 bg-white z-10">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <MapPin className="text-[#016B61]" size={28} />
                  <h2 className="text-2xl font-black text-slate-800">Select Delivery Address</h2>
                </div>
                <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-2xl transition-all">
                  <X size={24} />
                </button>
              </div>
            </div>

            <div className="p-8 space-y-6">
              {/* Loading */}
              {loading && (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="animate-spin text-[#016B61] mr-3" size={32} />
                  <span className="font-bold text-slate-600">Loading your addresses...</span>
                </div>
              )}

              {!loading && (
                <>
                  {/* Address List */}
                  <div className="space-y-3">
                    {addresses.length === 0 ? (
                      <div className="text-center py-12 text-slate-500">
                        <MapPin className="mx-auto mb-4 text-slate-300" size={48} />
                        <p className="font-bold text-lg">No saved addresses found</p>
                        <p className="text-sm">Add your first delivery address below</p>
                      </div>
                    ) : (
                      <div className="space-y-4 max-h-80 overflow-y-auto">
                        {addresses.map((address) => (
                          <motion.div
                            whileHover={{ scale: 1.01 }}
                            whileTap={{ scale: 0.99 }}
                            key={address.id}
                            className={`p-6 rounded-xl border-2 cursor-pointer transition-all hover:shadow-md group ${
                              selectedAddressId === address.id
                                ? 'border-[#016B61] bg-[#016B61]/5 shadow-md ring-2 ring-[#016B61]/20'
                                : 'border-slate-200 hover:border-slate-300'
                            }`}
                            onClick={() => setSelectedAddressId(address.id)}
                          >
                            <div className="flex items-start gap-4">
                              <div className={`flex-shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center mt-0.5 transition-all ${
                                selectedAddressId === address.id
                                  ? 'border-[#016B61] bg-[#016B61]'
                                  : 'border-slate-400 group-hover:border-[#016B61]'
                              }`}>
                                {selectedAddressId === address.id && <Check className="text-white w-3 h-3" />}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="font-bold text-slate-800 text-base leading-tight mb-1">
                                  {address.address_line}
                                </p>
                                <p className="text-slate-600 text-sm">
                                  {address.city}, {address.state} — {address.pincode}
                                </p>
                                {address.is_default && (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-1 mt-1 bg-emerald-100 text-emerald-800 text-xs font-bold rounded-full">
                                    <Check size={12} /> Default
                                  </span>
                                )}
                              </div>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Add New Address */}
                  <div className="pt-6 border-t border-slate-200">
                    <button
                      onClick={() => setShowAddForm(!showAddForm)}
                      className="flex items-center gap-3 w-full text-left px-6 py-4 text-slate-600 hover:text-[#016B61] hover:bg-slate-50 rounded-2xl font-bold transition-all"
                    >
                      <Plus size={20} className={showAddForm ? 'rotate-45 transition-transform' : 'transition-transform'} />
                      {showAddForm ? 'Cancel' : '+ Add New Address'}
                    </button>

                    <AnimatePresence>
                      {showAddForm && (
                        <motion.div 
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="mt-6 p-6 bg-slate-50 rounded-2xl space-y-4 overflow-hidden"
                        >
                          <textarea
                            placeholder="Address Line (Door no., Building, Street, Area)"
                            className="w-full p-4 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-[#016B61] focus:border-transparent resize-vertical min-h-[80px]"
                            value={newAddress.address_line}
                            onChange={(e) => setNewAddress({ ...newAddress, address_line: e.target.value })}
                          />
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <input
                              type="text"
                              placeholder="City"
                              className="p-4 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-[#016B61] focus:border-transparent"
                              value={newAddress.city}
                              onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                            />
                            <input
                              type="text"
                              placeholder="State"
                              className="p-4 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-[#016B61] focus:border-transparent"
                              value={newAddress.state}
                              onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })}
                            />
                            <input
                              type="text"
                              placeholder="Pincode"
                              maxLength={6}
                              className="p-4 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-[#016B61] focus:border-transparent md:col-span-2"
                              value={newAddress.pincode}
                              onChange={(e) => setNewAddress({ ...newAddress, pincode: e.target.value.replace(/[^0-9]/g, '') })}
                            />
                          </div>
                          <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={handleSaveNewAddress}
                            disabled={savingAddress}
                            className="w-full px-6 py-4 bg-[#016B61] text-white font-bold rounded-2xl hover:bg-opacity-90 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                          >
                            {savingAddress ? (
                              <><Loader2 className="animate-spin" size={20} /> Saving Address...</>
                            ) : (
                              'Save & Use This Address'
                            )}
                          </motion.button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </>
              )}

              {/* Confirm Button */}
              <motion.button
                whileHover={selectedAddressId && !placingOrder ? { scale: 1.02 } : {}}
                whileTap={selectedAddressId && !placingOrder ? { scale: 0.98 } : {}}
                onClick={handlePlaceOrder}
                disabled={placingOrder || !selectedAddressId || loading}
                className={`w-full px-8 py-5 font-black text-xl rounded-[2.5rem] transition-all shadow-2xl flex items-center justify-center gap-3 mt-8 ${
                  selectedAddressId && !placingOrder
                    ? 'bg-[#016B61] text-white hover:bg-opacity-90'
                    : 'bg-slate-100 text-slate-400 cursor-not-allowed opacity-50'
                }`}
              >
                {placingOrder ? (
                  <><Loader2 className="animate-spin" size={24} /> Placing Your Order...</>
                ) : (
                  'Confirm & Place Order'
                )}
              </motion.button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default AddressModal;