
import React, { useState, useContext, useEffect } from "react";
import { Plus, Search, Edit2, Trash2, Loader2, X, CheckCircle, Package } from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axiosConfig";
import { useToast } from "../../hooks/useToast";
import { DistThemeContext } from "../../layouts/DistributorLayout.jsx";
import ConfirmationModal from "../../components/common/ConfirmationModal";

export default function DistMedicines() {
  const { isDark } = useContext(DistThemeContext);
  const navigate = useNavigate();
  const toast = useToast();

  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterBrand, setFilterBrand] = useState("all");

  const [editingMed, setEditingMed] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  
  // --- Delete Modal States ---
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [medicineToDelete, setMedicineToDelete] = useState(null);

  const fetchMedicines = async () => {
    try {
      const res = await api.get('/distributor/medicines/');
      setMedicines(res.data);
    } catch (err) {
      console.error("Error fetching medicines:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMedicines();
  }, []);

  // --- Delete Function ---
  const handleDeleteTrigger = (id) => {
    setMedicineToDelete(id);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    try {
      const res = await api.delete(`/distributor/medicines/${medicineToDelete}`);
      if (res.data.success) {
        toast.success("Medicine deleted successfully!");
        fetchMedicines(); 
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to delete medicine.");
    } finally {
      setIsDeleteModalOpen(false);
      setMedicineToDelete(null);
    }
  };

  // --- Edit Functions ---
  const openEditModal = (med) => {
    const formattedDate = med.expiry_date ? med.expiry_date.split('T')[0] : "";
    setEditingMed({ ...med, expiry_date: formattedDate });
    setShowEditModal(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = new FormData();
      // Only append fields that are actual values
      Object.keys(editingMed).forEach(key => {
        if (key === 'image' && typeof editingMed[key] === 'string') return; // Don't send existing path as file
        data.append(key, editingMed[key]);
      });

      await api.put(`/distributor/medicines/${editingMed.id}`, data);
      toast.success("Medicine updated successfully!");
      setShowEditModal(false);
      fetchMedicines(); // Refresh list
    } catch (err) {
      toast.error("Failed to update medicine.");
    }
  };

  const filteredMedicines = medicines.filter((med) => {
    const matchesSearch = med.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          med.manufacturer?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesBrand = filterBrand === "all" || med.brand === filterBrand;
    return matchesSearch && matchesBrand;
  });

  if (loading) return (
    <div className="flex h-screen items-center justify-center">
      <Loader2 className="animate-spin text-blue-600" size={40} />
    </div>
  );

  return (
    <div className={`min-h-screen p-8 ${isDark ? "bg-[#0a0a0a]" : "bg-gray-50"}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className={`text-3xl font-bold ${isDark ? "text-white" : "text-gray-900"}`}>Medicines Inventory</h2>
          <p className="text-gray-500">Manage your medicine stock</p>
        </div>
        <button onClick={() => navigate("/distributor/medicines/add")} className="flex items-center gap-2 px-6 py-3 rounded-lg font-semibold text-white bg-[#0D4C92]">
          <Plus className="w-5 h-5" /> Add Medicine
        </button>
      </div>

      {/* Table Section */}
      <div className={`rounded-xl border p-6 ${isDark ? "bg-[#1a1a1a] border-gray-800" : "bg-white border-gray-200"}`}>
        <div className="flex items-center gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input type="text" placeholder="Search medicines by name or manufacturer..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className={`w-full pl-10 pr-4 py-3 rounded-lg border outline-none ${isDark ? "bg-[#0f0f0f] border-gray-700 text-white" : "bg-gray-50 border-gray-200"}`} />
          </div>
        </div>

        <div className="hidden md:block overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className={`border-b ${isDark ? "border-gray-700" : "border-gray-200"}`}>
                <th className="text-left py-4 px-4 font-semibold text-gray-500 uppercase text-xs">Image</th>
                <th className="text-left py-4 px-4 font-semibold text-gray-500 uppercase text-xs">Name</th>
                <th className="text-left py-4 px-4 font-semibold text-gray-500 uppercase text-xs">Brand</th>
                <th className="text-left py-4 px-4 font-semibold text-gray-500 uppercase text-xs">Category</th>
                <th className="text-left py-4 px-4 font-semibold text-gray-500 uppercase text-xs">Stock</th>
                <th className="text-left py-4 px-4 font-semibold text-gray-500 uppercase text-xs">Price</th>
                <th className="text-left py-4 px-4 font-semibold text-gray-500 uppercase text-xs">Expiry</th>
                <th className="text-left py-4 px-4 font-semibold text-gray-500 uppercase text-xs">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredMedicines.length > 0 ? filteredMedicines.map((med) => (
                <tr key={med.id} className={`border-b ${isDark ? "border-gray-700" : "border-gray-200"}`}>
                  <td className="py-4 px-4">
                    <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-100 border border-gray-200">
                      {med.image ? (
                        <img src={`http://localhost:5000${med.image}`} alt={med.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400">
                          <Package size={20} />
                        </div>
                      )}
                    </div>
                  </td>
                  <td className={`py-4 px-4 font-bold ${isDark ? "text-white" : "text-gray-900"}`}>
                    <div className="flex flex-col">
                      <span>{med.name}</span>
                      <span className="text-[10px] text-gray-400 font-normal uppercase">{med.manufacturer || 'No Manufacturer'}</span>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-gray-500">{med.brand}</td>
                  <td className="py-4 px-4">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${isDark ? 'bg-gray-800 text-gray-300' : 'bg-gray-100 text-gray-600'}`}>
                      {med.category || 'General'}
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${med.stock_quantity < 20 ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'}`}>
                      {med.stock_quantity} units
                    </span>
                  </td>
                  <td className="py-4 px-4 font-bold text-green-600">₹{med.price}</td>
                  <td className="py-4 px-4 text-gray-500">{new Date(med.expiry_date).toLocaleDateString()}</td>
                  <td className="py-4 px-4">
                    <div className="flex gap-2">
                      <button onClick={() => openEditModal(med)} className="p-2 bg-gray-100 rounded-lg hover:bg-gray-200"><Edit2 size={16}/></button>
                      <button onClick={() => handleDeleteTrigger(med.id)} className="p-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200"><Trash2 size={16}/></button>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr><td colSpan="8" className="text-center py-10 text-gray-500">Inventory is empty.</td></tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Card View */}
        <div className="md:hidden space-y-4">
          {filteredMedicines.length > 0 ? filteredMedicines.map((med) => (
            <div key={med.id} className={`p-4 rounded-xl border ${isDark ? "bg-[#0f0f0f] border-gray-800" : "bg-gray-50 border-gray-100"} space-y-4`}>
              <div className="flex gap-4">
                <div className="w-16 h-16 rounded-lg overflow-hidden bg-white border border-gray-200 shrink-0">
                  {med.image ? (
                    <img src={`http://localhost:5000${med.image}`} alt={med.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400">
                      <Package size={24} />
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className={`font-bold truncate ${isDark ? "text-white" : "text-gray-900"}`}>{med.name}</h4>
                  <p className="text-[10px] text-gray-400 uppercase font-medium truncate">{med.manufacturer || 'No Manufacturer'}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${isDark ? 'bg-gray-800 text-gray-300' : 'bg-gray-200 text-gray-600'}`}>
                      {med.brand}
                    </span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${isDark ? 'bg-gray-800 text-gray-300' : 'bg-white text-gray-600 border border-gray-200'}`}>
                      {med.category || 'General'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pb-4 border-b border-gray-200">
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase">Stock</p>
                  <p className={`text-sm font-bold ${med.stock_quantity < 20 ? 'text-red-500' : 'text-blue-500'}`}>
                    {med.stock_quantity} units
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase">Price</p>
                  <p className="text-sm font-bold text-green-600">₹{med.price}</p>
                </div>
              </div>

              <div className="flex justify-between items-center">
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase">Expiry</p>
                  <p className="text-xs text-gray-500">{new Date(med.expiry_date).toLocaleDateString()}</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => openEditModal(med)} className="p-2.5 bg-gray-100 rounded-xl hover:bg-gray-200"><Edit2 size={18}/></button>
                  <button onClick={() => handleDeleteTrigger(med.id)} className="p-2.5 bg-red-100 text-red-600 rounded-xl hover:bg-red-200"><Trash2 size={18}/></button>
                </div>
              </div>
            </div>
          )) : (
            <div className="text-center py-10 text-gray-500">No medicines found matching your search.</div>
          )}
        </div>
      </div>

      {/* --- EDIT POPUP MODAL --- */}
      {showEditModal && editingMed && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className={`w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden ${isDark ? "bg-[#1a1a1a] text-white" : "bg-white text-gray-900"}`}>
            <div className="p-6 border-b border-gray-700 flex justify-between items-center">
              <h3 className="text-xl font-bold">Edit Medicine</h3>
              <button onClick={() => setShowEditModal(false)} className="text-gray-500 hover:text-red-500"><X size={24}/></button>
            </div>
            
            <form onSubmit={handleEditSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="text-xs font-bold text-gray-500 uppercase">Medicine Image</label>
                  <div className="flex items-center gap-4 mt-1">
                    <input 
                      type="file" accept="image/*" 
                      onChange={(e) => setEditingMed({...editingMed, image: e.target.files[0]})}
                      className={`flex-1 p-2 rounded-xl border ${isDark ? "bg-[#0f0f0f] border-gray-700" : "bg-gray-50"}`} 
                    />
                    {editingMed.image && (
                      <div className="w-12 h-12 rounded-lg overflow-hidden border border-gray-300">
                        <img 
                          src={typeof editingMed.image === 'string' ? `http://localhost:5000${editingMed.image}` : URL.createObjectURL(editingMed.image)} 
                          alt="Preview" className="w-full h-full object-cover" 
                        />
                      </div>
                    )}
                  </div>
                </div>
                <div className="col-span-2">
                  <label className="text-xs font-bold text-gray-500 uppercase">Medicine Name</label>
                  <input type="text" value={editingMed.name} onChange={(e) => setEditingMed({...editingMed, name: e.target.value})} className={`w-full p-3 rounded-xl border mt-1 ${isDark ? "bg-[#0f0f0f] border-gray-700" : "bg-gray-50"}`} required />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase">Brand</label>
                  <input type="text" value={editingMed.brand} onChange={(e) => setEditingMed({...editingMed, brand: e.target.value})} className={`w-full p-3 rounded-xl border mt-1 ${isDark ? "bg-[#0f0f0f] border-gray-700" : "bg-gray-50"}`} required />
                </div>
                <div className="col-span-2 md:col-span-1">
                  <label className="text-xs font-bold text-gray-500 uppercase">Manufacturer</label>
                  <input type="text" value={editingMed.manufacturer || ''} onChange={(e) => setEditingMed({...editingMed, manufacturer: e.target.value})} className={`w-full p-3 rounded-xl border mt-1 ${isDark ? "bg-[#0f0f0f] border-gray-700" : "bg-gray-50"}`} />
                </div>
                <div className="col-span-2 md:col-span-1">
                  <label className="text-xs font-bold text-gray-500 uppercase">Category</label>
                  <select value={editingMed.category || 'General'} onChange={(e) => setEditingMed({...editingMed, category: e.target.value})} className={`w-full p-3 rounded-xl border mt-1 ${isDark ? "bg-[#0f0f0f] border-gray-700" : "bg-gray-50"}`}>
                    <option value="General">General</option>
                    <option value="Antibiotics">Antibiotics</option>
                    <option value="Painkillers">Painkillers</option>
                    <option value="Vitamins">Vitamins</option>
                    <option value="Cardiac">Cardiac</option>
                    <option value="Diabetic">Diabetic</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase">Price (₹)</label>
                  <input type="number" value={editingMed.price} onChange={(e) => setEditingMed({...editingMed, price: e.target.value})} className={`w-full p-3 rounded-xl border mt-1 ${isDark ? "bg-[#0f0f0f] border-gray-700" : "bg-gray-50"}`} required />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase">Stock Units</label>
                  <input type="number" value={editingMed.stock_quantity} onChange={(e) => setEditingMed({...editingMed, stock_quantity: e.target.value})} className={`w-full p-3 rounded-xl border mt-1 ${isDark ? "bg-[#0f0f0f] border-gray-700" : "bg-gray-50"}`} required />
                </div>
                <div className="col-span-2">
                  <label className="text-xs font-bold text-gray-500 uppercase">Expiry Date</label>
                  <input type="date" value={editingMed.expiry_date} onChange={(e) => setEditingMed({...editingMed, expiry_date: e.target.value})} className={`w-full p-3 rounded-xl border mt-1 ${isDark ? "bg-[#0f0f0f] border-gray-700" : "bg-gray-50"}`} required />
                </div>
              </div>
              
              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setShowEditModal(false)} className="flex-1 py-3 rounded-xl bg-gray-500 text-white font-bold hover:bg-gray-600">Cancel</button>
                <button type="submit" className="flex-1 py-3 rounded-xl bg-[#0D4C92] text-white font-bold hover:bg-blue-800">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- DELETE CONFIRMATION MODAL --- */}
      <ConfirmationModal 
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={confirmDelete}
        title="Delete Medicine?"
        message="Are you sure you want to delete this medicine? This action cannot be undone and may fail if the medicine is linked to existing orders."
        confirmText="Delete Now"
        type="danger"
      />
    </div>
  );
}