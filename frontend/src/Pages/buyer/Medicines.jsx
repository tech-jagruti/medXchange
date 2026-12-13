import React, { useState, useEffect, useMemo } from 'react';
import { Package, ShoppingCart, CreditCard, Search, Calendar, Building2, ChevronDown } from 'lucide-react';
import API from '../../api/axiosConfig';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../hooks/useToast';
import { useNavigate } from 'react-router-dom';

const Medicines = () => {
  const { addToCart } = useCart();
  const navigate = useNavigate();
  const toast = useToast();
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedCompany, setSelectedCompany] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [processingId, setProcessingId] = useState(null);

  // Categories list
  const categories = ["General", "Antibiotics", "Painkillers", "Vitamins", "Cardiac", "Diabetic"];

  // Extract unique companies from medicines
  const companies = useMemo(() => {
    const companySet = new Set();
    medicines.forEach(med => {
      if (med.brand) companySet.add(med.brand);
    });
    return Array.from(companySet).sort();
  }, [medicines]);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Fetch medicines when search term, company filter, or category filter changes
  useEffect(() => {
    const fetchMedicines = async () => {
      try {
        setLoading(true);
        const params = {};
        
        if (debouncedSearch) params.search = debouncedSearch;
        if (selectedCompany) params.company = selectedCompany;
        if (selectedCategory) params.category = selectedCategory;
        
        const res = await API.get('/buyer/medicines', { params });
        
        if (res.data.success) {
          setMedicines(res.data.data || []);
        } else {
          setMedicines([]);
        }
      } catch (err) {
        console.error("Fetch Error:", err);
        setMedicines([]);
      } finally {
        setLoading(false);
      }
    };
    
    fetchMedicines();
  }, [debouncedSearch, selectedCompany, selectedCategory]);

  const handleCompanyChange = (e) => setSelectedCompany(e.target.value);
  const handleCategoryChange = (e) => setSelectedCategory(e.target.value);

  const handleAddToCart = async (medicine) => {
    try {
      setProcessingId(medicine.id);
      await addToCart(
        medicine.id, 
        1, 
        medicine.distributor_id, 
        medicine.distributor_name
      );
    } catch (err) {
      console.error("Add to cart error:", err);
    } finally {
      setProcessingId(null);
    }
  };

  const handleBuyNow = async (medicine) => {
    try {
      setProcessingId(medicine.id);
      const res = await API.post('/buyer/cart/buy-now', {
        product_id: medicine.id,
        quantity: 1
      });
      if (res.data.success) {
        toast.success(`Order placed successfully! Order Number: ${res.data.order_number}`);
        navigate('/buyer/orders');
      }
    } catch (err) {
      toast.error(err.response?.data?.error || err.message || "Failed to place order");
    } finally {
      setProcessingId(null);
    }
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh]">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#016B61] mb-4"></div>
      <p className="font-bold text-[#016B61]">Loading Medicines...</p>
    </div>
  );

  return (
    <div className="max-w-[1400px] mx-auto p-4 md:p-8 space-y-8 bg-slate-50 min-h-screen">
      
      {/* Page Header */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">All Medicines</h1>
          <p className="text-slate-500 text-sm mt-1">Browse medicines from all distributors</p>
        </div>

        {/* Search and Filters */}
        <div className="flex flex-wrap gap-3 w-full xl:w-auto">
          {/* Category Filter */}
          <div className="relative w-full sm:w-40">
            <select
              value={selectedCategory}
              onChange={handleCategoryChange}
              className="w-full px-4 py-3 rounded-2xl border-none outline-none focus:ring-2 focus:ring-[#016B61] bg-white text-sm shadow-sm appearance-none cursor-pointer pr-10"
            >
              <option value="">All Categories</option>
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={18} />
          </div>

          {/* Company Filter Dropdown */}
          <div className="relative w-full sm:w-48">
            <select
              value={selectedCompany}
              onChange={handleCompanyChange}
              className="w-full px-4 py-3 rounded-2xl border-none outline-none focus:ring-2 focus:ring-[#016B61] bg-white text-sm shadow-sm appearance-none cursor-pointer pr-10"
            >
              <option value="">All Companies</option>
              {companies.map(company => (
                <option key={company} value={company}>{company}</option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={18} />
          </div>

          {/* Search Input */}
          <div className="relative w-full sm:w-64 shadow-sm">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text"
              placeholder="Search medicines..."
              className="w-full pl-12 pr-4 py-3 rounded-2xl border-none outline-none focus:ring-2 focus:ring-[#016B61] bg-white text-sm shadow-inner"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Results Count */}
      <div className="text-sm text-slate-500 font-medium">
        Showing {medicines.length} medicine{medicines.length !== 1 ? 's' : ''}
        {selectedCategory && ` in "${selectedCategory}"`}
        {selectedCompany && ` for "${selectedCompany}"`}
      </div>

      {/* Medicines Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {medicines.length > 0 ? medicines.map(medicine => (
          <div key={medicine.id} className="bg-white rounded-[2.5rem] p-5 shadow-sm border border-slate-100 hover:shadow-xl transition-all group overflow-hidden relative">
            
            {/* Image & Stock Badge */}
            <div className="flex justify-between items-start mb-4">
              <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center overflow-hidden border border-slate-100">
                {medicine.image ? (
<img
  src={`https://medxchange-akx0.onrender.com${medicine.image}`}
  alt={medicine.name}
  className="w-full h-full object-cover"
/>                ) : (
                  <Package size={24} className="text-[#016B61]" />
                )}
              </div>
              {medicine.stock_quantity < 50 && (
                <span className="bg-orange-100 text-orange-600 text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-tighter animate-pulse">
                  Low Stock
                </span>
              )}
            </div>

            <div className="mb-2">
              <h3 className="font-bold text-slate-800 text-lg leading-tight mb-1 line-clamp-1">{medicine.name}</h3>
              <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">{medicine.manufacturer || 'General Pharma'}</p>
            </div>
            
            {/* Distributor Info */}
            <div className="flex items-center gap-2 mb-4 text-sm text-slate-500">
              <Building2 size={14} />
              <span className="truncate font-medium">{medicine.distributor_name}</span>
            </div>

            <div className="space-y-3 mb-6">
              {/* Price & Stock info boxes */}
              <div className="flex items-center justify-between bg-slate-50 rounded-2xl p-3">
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Price</p>
                  <p className="text-xl font-black text-slate-900">₹{medicine.price}</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Stock</p>
                  <p className={`font-bold ${medicine.stock_quantity > 0 ? 'text-slate-800' : 'text-red-500'}`}>
                    {medicine.stock_quantity} Units
                  </p>
                </div>
              </div>

              {/* Expiry & Brand & Category */}
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between text-[11px] font-medium">
                  <div className="flex items-center gap-1.5 text-slate-500 bg-blue-50/50 px-3 py-1.5 rounded-xl">
                    <Calendar size={12} className="text-blue-500" />
                    <span>Exp: {medicine.expiry_date ? new Date(medicine.expiry_date).toLocaleDateString() : 'N/A'}</span>
                  </div>
                  <div className="bg-emerald-50 text-emerald-600 px-3 py-1.5 rounded-xl">
                    {medicine.category || 'General'}
                  </div>
                </div>
                <div className="bg-purple-50/50 text-purple-600 text-[11px] font-bold px-3 py-1.5 rounded-xl w-fit">
                    {medicine.brand || 'Generic'}
                </div>
              </div>
            </div>

            {/* Buttons */}
            <div className="flex flex-col gap-2">
              <button 
                onClick={() => handleAddToCart(medicine)}
                disabled={processingId === medicine.id}
                className="w-full py-3.5 rounded-2xl border-2 border-[#016B61] text-[#016B61] font-bold text-xs flex items-center justify-center gap-2 hover:bg-[#016B61] hover:text-white transition-all shadow-sm disabled:opacity-50"
              >
                {processingId === medicine.id ? <span>Processing...</span> : <><ShoppingCart size={14} /> Add to Cart</>}
              </button>
              <button 
                onClick={() => handleBuyNow(medicine)}
                disabled={processingId === medicine.id}
                className="w-full py-3.5 rounded-2xl bg-slate-900 text-white font-bold text-xs flex items-center justify-center gap-2 hover:bg-black transition-all shadow-lg shadow-slate-200 disabled:opacity-50"
              >
                {processingId === medicine.id ? <span>Processing...</span> : <><CreditCard size={14} /> Buy Now</>}
              </button>
            </div>
          </div>
        )) : (
          <div className="col-span-full py-32 text-center bg-white rounded-[3rem] shadow-inner">
            <Package size={48} className="mx-auto text-slate-200 mb-4" />
            <p className="text-slate-400 font-bold text-lg">No medicines found.</p>
            <p className="text-slate-300 text-sm">Try searching for a different medicine name or company.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Medicines;
