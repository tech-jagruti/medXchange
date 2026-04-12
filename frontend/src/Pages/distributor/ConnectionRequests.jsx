import React, { useState, useEffect, useContext, useMemo } from 'react';
import API from '../../api/axiosConfig';
import { useToast } from '../../hooks/useToast';
import { DistThemeContext } from '../../layouts/DistributorLayout';
import { 
  Check, 
  X, 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Calendar, 
  Loader2,
  Users
} from 'lucide-react';

const ConnectionRequests = () => {
  const [requests, setRequests] = useState([]);
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const { isDark } = useContext(DistThemeContext);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const res = await API.get('/distributor/connections/requests');
      if (res.data.success) {
        setRequests(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching connection requests:', err);
      toast.error('Failed to load requests');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleAction = async (requestId, action) => {
    try {
      const res = await API.put(`/distributor/connections/requests/${requestId}/${action}`);
      if (res.data.success) {
        toast.success(action === 'accept' ? "Request accepted!" : "Request rejected");
        fetchRequests();
      }
    } catch (err) {
      toast.error(err.response?.data?.error || `Failed to ${action} request`);
    }
  };

  const tabs = ['All', 'Pending', 'Accepted', 'Rejected'];

  const filteredRequests = useMemo(() => {
    if (activeTab === 'all') return requests;
    return requests.filter(req => req.status.toLowerCase() === activeTab.toLowerCase());
  }, [requests, activeTab]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <Loader2 className="animate-spin text-[#0D4C92]" size={48} />
        <p className={`font-medium ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Loading requests...</p>
      </div>
    );
  }

  return (
    <div className={`p-8 min-h-screen transition-colors duration-300 ${isDark ? 'bg-[#121212] text-white' : 'bg-gray-50 text-gray-900'}`}>
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Header */}
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight">Connection Requests</h1>
          <p className={`mt-2 text-lg ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
            Manage buyer connection requests
          </p>
        </div>

        {/* Tabs */}
        <div className={`flex flex-wrap gap-2 p-1.5 rounded-2xl ${isDark ? 'bg-[#1e1e1e] border border-gray-800' : 'bg-white border border-gray-100'} w-fit shadow-sm`}>
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab.toLowerCase())}
              className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${
                activeTab === tab.toLowerCase()
                  ? 'bg-[#0D4C92] text-white shadow-md'
                  : `${isDark ? 'text-gray-400 hover:text-white hover:bg-gray-800' : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100'}`
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Requests List */}
        <div className="grid grid-cols-1 gap-6">
          {filteredRequests.length === 0 ? (
            <div className={`rounded-[2.5rem] p-20 text-center border-2 border-dashed ${isDark ? 'bg-[#1e1e1e] border-gray-800' : 'bg-white border-gray-200'}`}>
              <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
                <Users className="text-gray-300" size={40} />
              </div>
              <h3 className="text-xl font-bold mb-2">No requests found</h3>
              <p className="text-gray-500">There are no connection requests in this category.</p>
            </div>
          ) : (
            filteredRequests.map((req) => (
              <div 
                key={req.id}
                className={`flex flex-col md:flex-row md:items-center justify-between p-8 rounded-[2rem] border transition-all hover:shadow-xl ${
                  isDark ? 'bg-[#1e1e1e] border-gray-800' : 'bg-white border-gray-100'
                }`}
              >
                {/* Left Side: Info */}
                <div className="flex-1 space-y-6">
                  <div>
                    <h3 className="text-2xl font-black tracking-tight">{req.shop_name}</h3>
                    <div className="flex flex-wrap items-center gap-3 mt-2">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-gray-500 uppercase tracking-widest">
                            <User size={14} className="text-[#0D4C92]" />
                            {req.buyer_name}
                        </div>
                        <div className="w-1.5 h-1.5 rounded-full bg-gray-300" />
                        <div className="flex items-center gap-1.5 text-xs font-bold text-gray-400 lowercase">
                            <Mail size={14} className="text-[#0D4C92]" />
                            {req.email}
                        </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex items-start gap-3">
                      <div className={`p-2 rounded-lg ${isDark ? 'bg-gray-800' : 'bg-gray-50'}`}>
                        <Phone size={16} className="text-[#0D4C92]" />
                      </div>
                      <div>
                        <p className="text-[10px] uppercase font-black text-gray-400 tracking-widest mb-0.5">Phone Number</p>
                        <p className="text-sm font-bold text-gray-600">{req.phone}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-start gap-3">
                      <div className={`p-2 rounded-lg ${isDark ? 'bg-gray-800' : 'bg-gray-50'}`}>
                        <MapPin size={16} className="text-[#0D4C92]" />
                      </div>
                      <div>
                        <p className="text-[10px] uppercase font-black text-gray-400 tracking-widest mb-0.5">Location</p>
                        <p className="text-sm font-bold text-gray-600">{req.city}, {req.address}</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-xs font-bold text-gray-400 italic">
                    <Calendar size={14} />
                    Requested on {new Date(req.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                  </div>
                </div>

                {/* Right Side: Actions */}
                <div className="mt-8 md:mt-0 md:ml-8 flex items-center justify-end">
                  {req.status === 'pending' ? (
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => handleAction(req.id, 'accept')}
                        className="flex items-center gap-2 px-6 py-3 bg-[#0D4C92] text-white rounded-xl font-bold hover:bg-[#0a3d75] transition-all shadow-lg active:scale-95 whitespace-nowrap"
                      >
                        <Check size={18} />
                        Accept
                      </button>
                      <button
                        onClick={() => handleAction(req.id, 'reject')}
                        className="flex items-center gap-2 px-6 py-3 bg-red-50 text-red-600 border border-red-100 rounded-xl font-bold hover:bg-red-100 transition-all active:scale-95 whitespace-nowrap"
                      >
                        <X size={18} />
                        Reject
                      </button>
                    </div>
                  ) : (
                    <div className={`flex items-center gap-2 px-5 py-2.5 rounded-full font-black text-xs uppercase tracking-widest ${
                      req.status === 'accepted' 
                        ? 'bg-green-100 text-green-700' 
                        : 'bg-red-100 text-red-700'
                    }`}>
                      {req.status === 'accepted' ? (
                        <>Accepted <Check size={14} className="ml-1" /></>
                      ) : (
                        <>Rejected <X size={14} className="ml-1" /></>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default ConnectionRequests;
