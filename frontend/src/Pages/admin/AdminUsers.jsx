import React, { useState, useEffect } from 'react';
import API from '../../api/axiosConfig';
import { Check, X, Loader2, Users, Clock, ShieldCheck } from 'lucide-react';
import { useToast } from '../../hooks/useToast';

const AdminUsers = () => {
  const [activeTab, setActiveTab] = useState('pending'); 
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const url = activeTab === 'pending' 
        ? '/admin/pending-distributors' 
        : '/admin/all-users';
      
      const res = await API.get(url);
      setUsers(res.data);
    } catch (err) {
      console.error("Fetch Error", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, [activeTab]);

  const handleVerify = async (userId, status) => {
    try {
      // Verify user API
      await API.post('/admin/verify-user', 
        { userId, role: "distributor", status }
      );
      toast.success(`User ${status} successfully!`);
      fetchUsers();
    } catch (err) {
      toast.error("Verification failed!");
    }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">User Management</h2>
        <div className="flex bg-gray-100 p-1 rounded-xl">
          <button 
            onClick={() => setActiveTab('pending')}
            className={`px-4 py-2 rounded-lg text-sm flex items-center gap-2 transition-all ${activeTab === 'pending' ? 'bg-white shadow-sm text-rose-600 font-bold' : 'text-gray-500'}`}
          >
            <Clock size={16} /> Pending
          </button>
          <button 
            onClick={() => setActiveTab('all')}
            className={`px-4 py-2 rounded-lg text-sm flex items-center gap-2 transition-all ${activeTab === 'all' ? 'bg-white shadow-sm text-rose-600 font-bold' : 'text-gray-500'}`}
          >
            <Users size={16} /> All Users
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Loader2 className="animate-spin text-rose-600" size={40} /></div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase font-bold">
              <tr>
                <th className="px-6 py-4">Name & Role</th>
                <th className="px-6 py-4">Email</th>
                {activeTab === 'pending' && <th className="px-6 py-4 text-center">Actions</th>}
                {activeTab === 'all' && <th className="px-6 py-4 text-center">Status</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {users.map((u) => (
                <tr key={u.id || u._id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-bold text-gray-900">{u.full_name || u.name}</div>
                    <div className="text-xs text-gray-400 font-medium uppercase">{u.role} {u.company_name && `| ${u.company_name}`}</div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">{u.email}</td>
                  {activeTab === 'pending' ? (
                    <td className="px-6 py-4 flex justify-center gap-2">
                      <button onClick={() => handleVerify(u.id, 'approved')} className="p-2 bg-green-50 text-green-600 rounded-lg hover:bg-green-600 hover:text-white transition-all"><Check size={18} /></button>
                      <button onClick={() => handleVerify(u.id, 'rejected')} className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-600 hover:text-white transition-all"><X size={18} /></button>
                    </td>
                  ) : (
                    <td className="px-6 py-4 text-center">
                       <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-xs font-bold flex items-center justify-center gap-1 mx-auto w-fit">
                         <ShieldCheck size={12}/> Active
                       </span>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
          {users.length === 0 && <div className="p-20 text-center text-gray-400">No users found in this category.</div>}
        </div>
      )}
    </div>
  );
};

export default AdminUsers;