import React, { useState, useEffect } from 'react';
import { User, Mail, Phone, MapPin, Search, Trash2, Calendar, ShoppingBag } from 'lucide-react';
import { useToast } from '../../hooks/useToast';
import API from '../../api/axiosConfig';
import ConfirmationModal from '../../components/common/ConfirmationModal';

const Buyers = () => {
    const [buyers, setBuyers] = useState([]);
    const toast = useToast();
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");

    const [isRemoveModalOpen, setIsRemoveModalOpen] = useState(false);
    const [buyerToRemove, setBuyerToRemove] = useState(null);

    const fetchBuyers = async () => {
        try {
            setLoading(true);
            const res = await API.get('/distributor/connections/buyers');
            if (res.data.success) {
                setBuyers(res.data.data);
            }
        } catch (err) {
            console.error('Error fetching buyers:', err);
            toast.error('Failed to load buyers');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBuyers();
    }, []);

    const handleRemoveTrigger = (id) => {
        setBuyerToRemove(id);
        setIsRemoveModalOpen(true);
    };

    const confirmRemove = async () => {
        try {
            const res = await API.delete(`/distributor/connections/buyers/${buyerToRemove}`);
            if (res.data.success) {
                toast.success('Buyer removed successfully');
                fetchBuyers();
            }
        } catch (err) {
            toast.error('Failed to remove buyer');
        } finally {
            setIsRemoveModalOpen(false);
            setBuyerToRemove(null);
        }
    };

    const filteredBuyers = buyers.filter(b => 
        b.shop_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.buyer_name?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) return (
        <div className="flex justify-center items-center min-h-[400px]">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0D4C92]"></div>
        </div>
    );

    return (
        <div className="p-6 space-y-8 max-w-7xl mx-auto">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <div className="flex items-center gap-3 mb-1">
                        <h1 className="text-2xl font-bold text-slate-900">My Buyers</h1>
                        <span className="bg-[#0D4C92]/10 text-[#0D4C92] px-2.5 py-0.5 rounded-full text-xs font-bold">
                            {buyers.length}
                        </span>
                    </div>
                    <p className="text-slate-500 text-sm">Buyers who are connected and can place orders with you</p>
                </div>

                <div className="relative max-w-md w-full">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input
                        type="text"
                        placeholder="Search by shop or buyer name..."
                        className="w-full pl-11 pr-4 py-3 rounded-xl bg-white border border-slate-200 outline-none focus:ring-2 focus:ring-[#0D4C92]/20 focus:border-[#0D4C92] transition-all"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {/* Content */}
            {filteredBuyers.length === 0 ? (
                <div className="bg-white rounded-[2rem] p-16 text-center border border-slate-100 shadow-sm">
                    <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
                        <ShoppingBag className="text-slate-300" size={40} />
                    </div>
                    <h3 className="text-xl font-bold text-slate-800 mb-2">
                        {searchTerm ? "No matching buyers found" : "No buyers connected yet"}
                    </h3>
                    <p className="text-slate-500 max-w-sm mx-auto">
                        {searchTerm ? "Try adjusting your search terms." : "Once you accept connection requests, your buyers will appear here."}
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredBuyers.map((buyer) => (
                        <div key={buyer.connection_id} className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 group relative hover:shadow-lg transition-all duration-300">
                            <div className="flex justify-between items-start mb-5">
                                <div className="w-14 h-14 bg-slate-50 rounded-2xl flex items-center justify-center text-[#0D4C92] group-hover:bg-[#0D4C92]/10 transition-colors">
                                    <User size={28} />
                                </div>
                                <button
                                    onClick={() => handleRemoveTrigger(buyer.connection_id)}
                                    className="p-2 text-slate-300 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                                    title="Remove Connection"
                                >
                                    <Trash2 size={18} />
                                </button>
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <h3 className="font-bold text-slate-900 text-xl mb-1 line-clamp-1">{buyer.shop_name}</h3>
                                    <p className="text-[#0D4C92] font-semibold text-sm flex items-center gap-1.5">
                                        <User size={14} /> {buyer.buyer_name}
                                    </p>
                                </div>

                                <div className="space-y-2.5">
                                    <div className="flex items-center gap-3 text-slate-600 text-sm">
                                        <Mail size={16} className="text-slate-400 shrink-0" />
                                        <span className="truncate">{buyer.email}</span>
                                    </div>
                                    <div className="flex items-center gap-3 text-slate-600 text-sm">
                                        <Phone size={16} className="text-slate-400 shrink-0" />
                                        <span>{buyer.phone}</span>
                                    </div>
                                    <div className="flex items-start gap-3 text-slate-600 text-sm">
                                        <MapPin size={16} className="text-slate-400 shrink-0 mt-0.5" />
                                        <span className="line-clamp-2">{buyer.address || [buyer.city, buyer.state].filter(Boolean).join(', ') || "No address provided"}</span>
                                    </div>
                                </div>

                                <div className="pt-5 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400 uppercase tracking-widest font-bold">
                                    <div className="flex items-center gap-1.5">
                                        <Calendar size={12} /> Connected Since
                                    </div>
                                    <span>{new Date(buyer.connected_since).toLocaleDateString(undefined, { month: 'short', year: 'numeric', day: 'numeric' })}</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <ConfirmationModal 
                isOpen={isRemoveModalOpen}
                onClose={() => setIsRemoveModalOpen(false)}
                onConfirm={confirmRemove}
                title="Remove Connection?"
                message="Are you sure you want to remove this buyer? They will no longer be able to place orders with you."
                confirmText="Remove Now"
                type="danger"
            />
        </div>
    );
};

export default Buyers;
