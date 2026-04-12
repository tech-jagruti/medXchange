import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Package, ShoppingCart, CreditCard, ArrowLeft, Calendar, Info, Search } from 'lucide-react';
import API from '../../api/axiosConfig';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../hooks/useToast';

const DistributorProducts = () => {
  const { distributorId } = useParams();
  const navigate = useNavigate();
   const { addToCart } = useCart();
  const toast = useToast();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [processingId, setProcessingId] = useState(null);
  const [distributorName, setDistributorName] = useState("");

  useEffect(() => {
    const fetchMedicines = async () => {
      try {
        setLoading(true);
        
        console.log("DEBUG - Distributor ID:", distributorId);
        
        if (!distributorId) {
          console.error("ERROR: distributorId is undefined or null");
          setLoading(false);
          return;
        }

        const res = await API.get(`/buyer/distributors/${distributorId}/products`);
        
        console.log("DEBUG - API Response:", res);
        console.log("DEBUG - Response Data:", res.data);
        
        if (res.data.success) {
          console.log("DEBUG - Medicines found:", res.data.data);
          setProducts(res.data.data || []);
          
          // Set distributor name if available from first product
          if (res.data.data && res.data.data.length > 0) {
            // We don't have distributor name from this endpoint, use a default
            setDistributorName(`Distributor #${distributorId}`);
          }
        } else {
          console.warn("DEBUG - API returned success: false", res.data.message);
          setProducts([]);
        }
      } catch (err) {
        console.error("Fetch Error:", err);
        console.error("Error Response:", err.response?.data);
      } finally {
        setLoading(false);
      }
    };
    
    fetchMedicines();
  }, [distributorId]);

  const filteredProducts = products.filter(p => 
    p.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAddToCart = async (product) => {
    try {
      console.log("Adding to cart:", product.id, product.name);
      console.log("Distributor ID:", product.distributor_id);
      setProcessingId(product.id);
      
      // Pass distributor info to cart context
      await addToCart(
        product.id, 
        1, 
        product.distributor_id, 
        distributorName
      );
      
    } catch (err) {
      console.error("Add to cart error:", err);
      toast.error(err.response?.data?.error || "Failed to add to cart");
    } finally {
      setProcessingId(null);
    }
  };

  const handleBuyNow = async (product) => {
    try {
      console.log("Buy Now:", product.id, product.name);
      setProcessingId(product.id);
      
      const res = await API.post('/buyer/cart/buy-now', {
        product_id: product.id,
        quantity: 1
      });
      
      if (res.data.success) {
        toast.success(`Order placed successfully! Order Number: ${res.data.order_number}`);
        navigate('/buyer/orders');
      }
      
    } catch (err) {
      console.error("Buy Now error:", err);
      toast.error(err.response?.data?.error || err.message || "Failed to place order");
    } finally {
      setProcessingId(null);
    }
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh]">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#016B61] mb-4"></div>
      <p className="font-bold text-[#016B61]">Loading Distributor Catalog...</p>
    </div>
  );

  return (
    <div className="max-w-[1400px] mx-auto p-4 md:p-8 space-y-8 bg-slate-50 min-h-screen">
      
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <button 
          onClick={() => navigate(-1)} 
          className="flex items-center gap-2 text-slate-600 hover:text-[#016B61] font-bold transition-all w-fit group"
        >
          <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform"/> 
          Back to Marketplace
        </button>

        <div className="relative w-full md:w-96 shadow-sm">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text"
            placeholder="Search medicine in this catalog..."
            className="w-full pl-12 pr-4 py-3 rounded-2xl border-none outline-none focus:ring-2 focus:ring-[#016B61] bg-white text-sm shadow-inner"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredProducts.length > 0 ? filteredProducts.map(p => (
          <div key={p.id} className="bg-white rounded-[2.5rem] p-5 shadow-sm border border-slate-100 hover:shadow-xl transition-all group overflow-hidden relative">
            
            {/* Stock Badge */}
            <div className="flex justify-between items-start mb-4">
              <div className="bg-slate-50 p-3 rounded-2xl text-[#016B61]">
                <Package size={24} />
              </div>
              {p.stock_quantity < 50 && (
                <span className="bg-orange-100 text-orange-600 text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-tighter animate-pulse">
                  Low Stock
                </span>
              )}
            </div>

            <h3 className="font-bold text-slate-800 text-lg leading-tight mb-2 h-12 line-clamp-2">{p.name}</h3>
            
            <div className="space-y-3 mb-6">
              {/* Price & Stock info boxes */}
              <div className="flex items-center justify-between bg-slate-50 rounded-2xl p-3">
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Price</p>
                  <p className="text-xl font-black text-slate-900">₹{p.price}</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Stock</p>
                  <p className={`font-bold ${p.stock_quantity > 0 ? 'text-slate-800' : 'text-red-500'}`}>
                    {p.stock_quantity} Units
                  </p>
                </div>
              </div>

              {/* Expiry & Category */}
              <div className="grid grid-cols-2 gap-2 text-[11px] font-medium">
                <div className="flex items-center gap-1.5 text-slate-500 bg-blue-50/50 p-2 rounded-xl">
                  <Calendar size={14} className="text-blue-500" />
                  <span>Exp: {p.expiry_date ? new Date(p.expiry_date).toLocaleDateString() : 'N/A'}</span>
                </div>
                <div className="flex items-center gap-1.5 text-slate-500 bg-purple-50/50 p-2 rounded-xl">
                  <Info size={14} className="text-purple-500" />
                  <span className="truncate">{p.brand || 'Medicine'}</span>
                </div>
              </div>
            </div>

            {/* Buttons */}
            <div className="flex flex-col gap-2">
              <button 
                onClick={() => handleAddToCart(p)}
                disabled={processingId === p.id}
                className="w-full py-3.5 rounded-2xl border-2 border-[#016B61] text-[#016B61] font-bold text-xs flex items-center justify-center gap-2 hover:bg-[#016B61] hover:text-white transition-all active:scale-95 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {processingId === p.id ? (
                  <span>Processing...</span>
                ) : (
                  <>
                    <ShoppingCart size={14} /> Add to Cart
                  </>
                )}
              </button>
              <button 
                onClick={() => handleBuyNow(p)}
                disabled={processingId === p.id}
                className="w-full py-3.5 rounded-2xl bg-slate-900 text-white font-bold text-xs flex items-center justify-center gap-2 hover:bg-black transition-all active:scale-95 shadow-lg shadow-slate-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {processingId === p.id ? (
                  <span>Processing...</span>
                ) : (
                  <>
                    <CreditCard size={14} /> Buy Now
                  </>
                )}
              </button>
            </div>
          </div>
        )) : (
          <div className="col-span-full py-32 text-center bg-white rounded-[3rem] shadow-inner">
            <Package size={48} className="mx-auto text-slate-200 mb-4" />
            <p className="text-slate-400 font-bold text-lg">No medicines found in this catalog.</p>
            <p className="text-slate-300 text-sm">Try searching for a different name.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default DistributorProducts;
