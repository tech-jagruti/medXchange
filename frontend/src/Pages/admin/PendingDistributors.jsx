import React, { useState, useEffect } from 'react';
import API from '../../api/axiosConfig';
import { Check, X, Loader2, UserCheck, FileText, Phone, MapPin, Hash } from 'lucide-react';
import { useToast } from '../../hooks/useToast';

const PendingDistributors = () => {
  const [distributors, setDistributors] = useState([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  const fetchPending = async () => {
    try {
      const res = await API.get('/admin/pending-distributors');
      setDistributors(Array.isArray(res.data) ? res.data : []); 
    } catch (err) {
      console.error("Error fetching pending list", err);
      toast.error('Failed to fetch pending requests');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchPending(); }, []);

  const handleVerify = async (userId, status) => {
    try {
      const res = await API.post('/admin/verify-user', 
        { userId: userId, role: "distributor", status: status }
      );
      if (res.data.success || res.status === 200) {
        toast.success(`Distributor ${status === 'approved' ? 'Approved' : 'Rejected'}!`);
        fetchPending(); 
      }
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.error || "Action failed!");
    }
  };

  if (loading) return <div className="flex justify-center p-10"><Loader2 className="animate-spin text-rose-600" size={40} /></div>;

  return (
    <div className="p-6 bg-white rounded-2xl shadow-sm border border-gray-100">
      <div className="flex items-center gap-3 mb-6">
        <UserCheck className="text-orange-500" size={28} />
        <div>
          <h2 className="text-xl font-bold text-gray-800">Review Distributor Requests</h2>
          <p className="text-sm text-gray-500">Approve or reject new distributor registrations</p>
        </div>
      </div>

      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
              <th className="px-6 py-4 font-semibold">Distributor Info</th>
              <th className="px-6 py-4 font-semibold">Contact & Address</th>
              <th className="px-6 py-4 font-semibold">License details</th>
              <th className="px-6 py-4 font-semibold text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {distributors.map((dist) => (
              <tr key={dist.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4">
                  <div className="font-bold text-gray-900 text-base">{dist.company_name}</div>
                  <div className="text-sm text-gray-600">{dist.full_name}</div>
                  <div className="text-xs text-gray-400 mt-1">{new Date(dist.created_at).toLocaleDateString()}</div>
                </td>
                <td className="px-6 py-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Phone size={14} className="text-gray-400"/> {dist.phone || 'N/A'}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <span className="text-gray-400 font-bold text-[10px] w-3.5">@</span> {dist.email}
                    </div>
                    {dist.address && (
                      <div className="flex items-start gap-2 text-sm text-gray-600 mt-1">
                        <MapPin size={14} className="text-gray-400 mt-0.5"/> 
                        <span className="truncate max-w-[200px]" title={dist.address}>{dist.address}</span>
                      </div>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-sm text-gray-700">
                      <FileText size={14} className="text-orange-500"/>
                      <span className="font-medium">Lic:</span> {dist.license_number || 'N/A'}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-700">
                      <Hash size={14} className="text-gray-400"/>
                      <span className="font-medium">GST:</span> {dist.gst_number || 'N/A'}
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex justify-center gap-3">
                    <button 
                      onClick={() => handleVerify(dist.id, 'approved')}
                      className="px-4 py-2 bg-green-50 text-green-700 font-bold text-sm rounded-lg hover:bg-green-600 hover:text-white transition-all shadow-sm flex items-center gap-2"
                    >
                      <Check size={16} /> Approve
                    </button>
                    <button 
                      onClick={() => handleVerify(dist.id, 'rejected')}
                      className="px-4 py-2 bg-red-50 text-red-700 font-bold text-sm rounded-lg hover:bg-red-600 hover:text-white transition-all shadow-sm flex items-center gap-2"
                    >
                      <X size={16} /> Reject
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Card View */}
      <div className="md:hidden space-y-4">
        {distributors.map((dist) => (
          <div key={dist.id} className="bg-gray-50 rounded-2xl p-4 border border-gray-100 space-y-4">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-bold text-gray-900">{dist.company_name}</h3>
                <p className="text-sm text-gray-600">{dist.full_name}</p>
                <p className="text-[10px] text-gray-400 mt-1">{new Date(dist.created_at).toLocaleDateString()}</p>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="space-y-2">
                <p className="font-bold text-gray-400 uppercase text-[10px]">Contact</p>
                <div className="flex items-center gap-2 text-gray-600"><Phone size={12}/> {dist.phone || 'N/A'}</div>
                <div className="flex items-center gap-2 text-gray-600 truncate max-w-full"><span className="font-bold">@</span> {dist.email}</div>
              </div>
              <div className="space-y-2">
                <p className="font-bold text-gray-400 uppercase text-[10px]">Legal</p>
                <div className="flex items-center gap-2 text-gray-600"><FileText size={12} className="text-orange-500"/> Lic: {dist.license_number || 'N/A'}</div>
                <div className="flex items-center gap-2 text-gray-600"><Hash size={12}/> GST: {dist.gst_number || 'N/A'}</div>
              </div>
            </div>

            {dist.address && (
              <div className="pt-2 border-t border-gray-200">
                 <p className="font-bold text-gray-400 uppercase text-[10px] mb-1">Address</p>
                 <div className="flex items-start gap-2 text-xs text-gray-600">
                   <MapPin size={12} className="mt-0.5 shrink-0"/> {dist.address}
                 </div>
              </div>
            )}

            <div className="flex gap-2 pt-2">
              <button 
                onClick={() => handleVerify(dist.id, 'approved')}
                className="flex-1 py-2 bg-green-600 text-white font-bold text-sm rounded-xl transition-all shadow-sm flex items-center justify-center gap-2"
              >
                <Check size={16} /> Approve
              </button>
              <button 
                onClick={() => handleVerify(dist.id, 'rejected')}
                className="flex-1 py-2 bg-red-600 text-white font-bold text-sm rounded-xl transition-all shadow-sm flex items-center justify-center gap-2"
              >
                <X size={16} /> Reject
              </button>
            </div>
          </div>
        ))}
      </div>

      {distributors.length === 0 && (
        <div className="text-center py-12 text-gray-400 font-medium bg-gray-50/50 rounded-xl">
          <UserCheck size={48} className="mx-auto text-gray-300 mb-4" />
          No pending registration requests.
        </div>
      )}
    </div>
  );
};

export default PendingDistributors;