import React, { useState, useEffect } from 'react';
import API from '../../api/axiosConfig';
import { Package, Search, Loader2, AlertTriangle, IndianRupee } from 'lucide-react';

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await API.get('/admin/all-products');

        const data = Array.isArray(res.data) ? res.data : (res.data.products || res.data.medicines || []);
        setProducts(data);
      } catch (err) {
        console.error("Error fetching inventory:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const filteredProducts = products.filter(p => 
    p.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return (
    <div className="flex justify-center items-center h-screen">
      <Loader2 className="animate-spin text-rose-600" size={40} />
    </div>
  );

  return (
    <div className="p-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Inventory Control</h1>
          <p className="text-sm text-gray-500">Manage medicines listed by all distributors</p>
        </div>
        
        <div className="flex items-center gap-4 w-full md:w-auto">
          <div className="relative w-full md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Search medicine..." 
              className="w-full pl-10 pr-4 py-2 border rounded-xl focus:ring-2 focus:ring-rose-500 outline-none"
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="bg-rose-50 text-rose-700 px-4 py-2 rounded-xl font-bold border border-rose-100">
            {products.length} Items
          </div>
        </div>
      </div>

      {products.length === 0 ? (
        <div className="bg-white border-2 border-dashed border-gray-100 rounded-3xl p-20 text-center shadow-sm">
          <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <Package className="text-gray-300" size={40} />
          </div>
          <h3 className="text-xl font-bold text-gray-700">No Medicines Found</h3>
          <p className="text-gray-400 mt-2">Check if your backend API is returning the correct database data.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredProducts.map((p) => {
            const stock = p.stock_quantity !== undefined ? p.stock_quantity : p.stock;
const imageUrl = p.image ? `https://medxchange-akx0.onrender.com/uploads/medicines/${p.image}` : null;            
            return (
            <div key={p._id || p.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl transition-all group overflow-hidden flex flex-col h-full">
              {/* Image Section */}
              <div className="relative h-48 bg-gray-50 w-full overflow-hidden flex items-center justify-center">
                {imageUrl ? (
                  <img 
                    src={imageUrl} 
                    alt={p.name} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    onError={(e) => {
                      e.target.onerror = null; // Prevent infinite loop
                      e.target.src = ''; // Clear source
                      e.target.className = 'hidden'; // Hide broken image
                      // Show fallback icon
                      e.target.nextSibling.classList.remove('hidden');
                      e.target.nextSibling.classList.add('flex');
                    }}
                  />
                ) : null}
                
                {/* Fallback Icon - shown if no image or image fails to load */}
                <div className={`w-full h-full ${imageUrl ? 'hidden' : 'flex'} items-center justify-center bg-gray-50 text-gray-300`}>
                  <Package size={64} className="opacity-50" />
                </div>

                {stock < 10 && (
                  <span className="absolute top-3 right-3 flex items-center gap-1 text-[10px] bg-red-500 text-white px-2 py-1 rounded-full font-black animate-pulse shadow-md">
                    <AlertTriangle size={10} /> LOW STOCK
                  </span>
                )}
                
                {/* Distributor Badge */}
                <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-md text-[10px] font-bold text-gray-700 shadow-sm border border-gray-200/50">
                  By: {p.distributor_name || "Unknown"}
                </div>
              </div>
              
              {/* Content Section */}
              <div className="p-5 flex-grow flex flex-col">
                <h3 className="font-bold text-gray-800 text-lg mb-1 line-clamp-1" title={p.name}>{p.name}</h3>
                <p className="text-xs text-rose-500 font-bold uppercase tracking-wider mb-4 flex-grow">{p.category || "General"}</p>
                
                <div className="flex justify-between items-end border-t border-gray-50 pt-4 mt-auto">
                  <div>
                    <p className="text-[10px] text-gray-400 uppercase font-bold">Price</p>
                    <div className="flex items-center text-gray-900 font-black text-xl">
                      <IndianRupee size={16} />{p.price}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] text-gray-400 uppercase font-bold">Stock</p>
                    <p className={`font-bold ${stock < 10 ? 'text-red-500' : 'text-gray-700'}`}>{stock} Units</p>
                  </div>
                </div>
              </div>
            </div>
          )})}
        </div>
      )}
    </div>
  );
};

export default AdminProducts;