import { useState, useContext, useRef } from "react";
import { ArrowLeft, Package, Loader2, Calendar, ClipboardList, Tag, Layers, ShieldAlert, FileUp, CheckCircle, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axiosConfig";
import { useToast } from "../../hooks/useToast";
import { DistThemeContext } from "../../layouts/DistributorLayout.jsx";

export default function DistAddMedicine() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null); 
  const { isDark } = useContext(DistThemeContext);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [file, setFile] = useState(null);
  const toast = useToast();

  const [formData, setFormData] = useState({
    name: "",
    brand: "",
    manufacturer: "",
    category: "General",
    batch_number: "",
    stock_quantity: "",
    price: "",
    expiry_date: "",
    low_stock_threshold: 10,
  });
  const [image, setImage] = useState(null);

  // --- Manual Add Logic ---
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!formData.name || !formData.brand || !formData.batch_number || !formData.price || !formData.stock_quantity || !formData.expiry_date) {
      toast.warn("Please fill all required fields.");
      return;
    }

    setLoading(true);
    try {
      const data = new FormData();
      
      // Append all form fields
      Object.keys(formData).forEach(key => {
        data.append(key, formData[key]);
      });
      
      // Append image if selected
      if (image) {
        data.append("image", image);
      }

      console.log("Submitting medicine data:", Object.fromEntries(data.entries()));

      const response = await api.post("/distributor/medicines", data, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      if (response.data.success) {
        toast.success("Medicine added successfully!");
        setFormData({
          name: "",
          brand: "",
          manufacturer: "",
          category: "General",
          batch_number: "",
          stock_quantity: "",
          price: "",
          expiry_date: "",
          low_stock_threshold: 10,
        });
        setImage(null);
        navigate("/distributor/distmedicines");
      } else {
        toast.error(response.data.message || "Failed to add medicine.");
      }
    } catch (err) {
      console.error("Add Medicine Error:", err);
      const errorMsg = err.response?.data?.message || err.response?.data?.error || "Failed to add medicine. Check server logs.";
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  // --- Bulk Upload Logic (FIXED) ---
  const handleBulkUpload = async () => {
    if (!file) return toast.warn("Please select a file first.");

    const data = new FormData();
    data.append("file", file); // Backend expects 'file' field

    setUploading(true);
    try {
      const res = await api.post("/distributor/medicines/bulk-upload", data);
      toast.success(res.data.message || "Upload Successful!");
      navigate("/distributor/distmedicines");
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.error || "CSV Upload Failed. Check if file is valid CSV.");
    } finally {
      setUploading(false);
      setFile(null);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const primaryBlue = "#0D4C92";

  return (
    <div className={`min-h-screen p-6 transition-colors duration-300 ${isDark ? "bg-[#0a0a0a]" : "bg-gray-50"}`}>
      <div className="max-w-4xl mx-auto">
        
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <button onClick={() => navigate(-1)} className={`p-2 rounded-lg ${isDark ? "hover:bg-gray-800 text-white" : "hover:bg-gray-200 text-gray-600"}`}>
            <ArrowLeft className="h-6 w-6" />
          </button>
          <div>
            <h1 className={`text-2xl font-bold ${isDark ? "text-white" : "text-gray-900"}`}>Inventory Management</h1>
            <p className="text-sm text-gray-500">Add medicines manually or via CSV</p>
          </div>
        </div>

        {/* --- BULK UPLOAD SECTION (Visual Fix) --- */}
        <div className={`mb-8 p-6 rounded-2xl border-2 border-dashed transition-all ${isDark ? "bg-[#1a1a1a] border-gray-700" : "bg-blue-50/50 border-blue-200"}`}>
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className={`p-3 rounded-full ${isDark ? "bg-gray-800" : "bg-blue-100"}`}>
                <FileUp className={isDark ? "text-blue-400" : "text-blue-700"} size={24} />
              </div>
              <div>
                <h3 className={`font-bold ${isDark ? "text-white" : "text-blue-900"}`}>Bulk Import</h3>
                <p className="text-xs text-gray-500">Upload CSV (name, brand, batch, price, stock, expiry)</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <input 
                type="file" accept=".csv" 
                ref={fileInputRef}
                onChange={(e) => setFile(e.target.files[0])}
                className="hidden" 
              />
              <button
                type="button"
                onClick={() => fileInputRef.current.click()}
                className={`px-4 py-2 rounded-lg text-sm font-medium border ${isDark ? "border-gray-600 text-gray-300" : "border-blue-300 text-blue-700 bg-white"}`}
              >
                {file ? file.name : "Select CSV File"}
              </button>
              <button
                type="button"
                onClick={handleBulkUpload}
                disabled={uploading || !file}
                className={`px-6 py-2 rounded-xl font-bold text-white transition-all flex items-center gap-2 ${uploading ? "bg-gray-500 cursor-not-allowed" : "bg-green-600 hover:bg-green-700 shadow-lg active:scale-95"}`}
              >
                {uploading ? <Loader2 className="animate-spin h-4 w-4" /> : <CheckCircle size={18} />}
                {uploading ? "Uploading..." : "Process CSV"}
              </button>
            </div>
          </div>
        </div>

        <div className="relative flex py-5 items-center">
            <div className="grow border-t border-gray-300"></div>
            <span className="shrink mx-4 text-gray-400 text-xs uppercase tracking-widest font-bold">OR Manual Entry</span>
            <div className="grow border-t border-gray-300"></div>
        </div>

        {/* --- MANUAL FORM (With Placeholders) --- */}
        <form onSubmit={handleSubmit} className="space-y-6 mt-4">
          <div className={`rounded-2xl border p-8 shadow-sm ${isDark ? "bg-[#1a1a1a] border-gray-700" : "bg-white border-gray-200"}`}>
            <div className="grid md:grid-cols-2 gap-x-8 gap-y-6">
              
              {/* Image Upload */}
              <div className="col-span-2">
                <label className="flex items-center gap-2 mb-2 text-sm font-semibold text-gray-500 uppercase">
                  Medicine Image (Optional)
                </label>
                <div className={`p-4 rounded-2xl border-2 border-dashed flex flex-col items-center gap-4 transition-all relative ${isDark ? "bg-[#0f0f0f] border-gray-700" : "bg-gray-50 border-gray-200"}`}>
                  {image ? (
                    <div className="relative group w-32 h-32">
                      <img src={URL.createObjectURL(image)} alt="Preview" className="w-full h-full object-cover rounded-xl shadow-lg" />
                      <button 
                        type="button" onClick={() => setImage(null)}
                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-md hover:bg-red-600 transition-colors"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ) : (
                    <div className="text-center py-4">
                      <div className={`w-16 h-16 rounded-full mx-auto flex items-center justify-center mb-2 ${isDark ? "bg-gray-800" : "bg-blue-50"}`}>
                        <FileUp className={isDark ? "text-blue-400" : "text-blue-600"} size={24} />
                      </div>
                      <p className="text-sm text-gray-500">Drag & drop or click to upload</p>
                    </div>
                  )}
                  <input 
                    type="file" accept="image/*" 
                    onChange={(e) => setImage(e.target.files[0])}
                    className="absolute inset-x-0 h-full opacity-0 cursor-pointer" 
                  />
                  {!image && (
                    <button type="button" className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider ${isDark ? "bg-blue-900/30 text-blue-400" : "bg-blue-100 text-blue-700"}`}>
                      Select Image
                    </button>
                  )}
                </div>
              </div>

              {/* Name */}
              <div className="col-span-2 md:col-span-1">
                <label className="flex items-center gap-2 mb-2 text-sm font-semibold text-gray-500 uppercase">
                  <Package size={16} /> Medicine Name
                </label>
                <input 
                  type="text" name="name" placeholder="e.g. Paracetamol 650mg"
                  value={formData.name} onChange={handleChange} required 
                  className={`w-full p-3 rounded-xl border outline-none focus:ring-2 ${isDark ? "bg-[#0f0f0f] border-gray-700 text-white focus:ring-blue-900" : "bg-gray-50 border-gray-200 focus:ring-blue-100"}`} 
                />
              </div>

              {/* Brand */}
              <div className="col-span-2 md:col-span-1">
                <label className="flex items-center gap-2 mb-2 text-sm font-semibold text-gray-500 uppercase">
                  <Tag size={16} /> Brand
                </label>
                <input 
                  type="text" name="brand" placeholder="e.g. Cipla, Sun Pharma"
                  value={formData.brand} onChange={handleChange} required 
                  className={`w-full p-3 rounded-xl border outline-none focus:ring-2 ${isDark ? "bg-[#0f0f0f] border-gray-700 text-white focus:ring-blue-900" : "bg-gray-50 border-gray-200 focus:ring-blue-100"}`} 
                />
              </div>

              {/* Manufacturer */}
              <div className="col-span-2 md:col-span-1">
                <label className="flex items-center gap-2 mb-2 text-sm font-semibold text-gray-500 uppercase">
                  <ShieldAlert size={16} /> Manufacturer (Optional)
                </label>
                <input 
                  type="text" name="manufacturer" placeholder="e.g. Pfizer Inc."
                  value={formData.manufacturer} onChange={handleChange}
                  className={`w-full p-3 rounded-xl border outline-none focus:ring-2 ${isDark ? "bg-[#0f0f0f] border-gray-700 text-white focus:ring-blue-900" : "bg-gray-50 border-gray-200 focus:ring-blue-100"}`} 
                />
              </div>

              {/* Category */}
              <div className="col-span-2 md:col-span-1">
                <label className="flex items-center gap-2 mb-2 text-sm font-semibold text-gray-500 uppercase">
                  <Layers size={16} /> Category
                </label>
                <select 
                  name="category" value={formData.category} onChange={handleChange} required
                  className={`w-full p-3 rounded-xl border outline-none focus:ring-2 ${isDark ? "bg-[#0f0f0f] border-gray-700 text-white focus:ring-blue-900" : "bg-gray-50 border-gray-200 focus:ring-blue-100"}`}
                >
                  <option value="General">General</option>
                  <option value="Antibiotics">Antibiotics</option>
                  <option value="Painkillers">Painkillers</option>
                  <option value="Vitamins">Vitamins</option>
                  <option value="Cardiac">Cardiac</option>
                  <option value="Diabetic">Diabetic</option>
                </select>
              </div>

              {/* Batch */}
              <div className="col-span-2 md:col-span-1">
                <label className="flex items-center gap-2 mb-2 text-sm font-semibold text-gray-500 uppercase">
                  <ClipboardList size={16} /> Batch Number
                </label>
                <input 
                  type="text" name="batch_number" placeholder="e.g. BATCH-2024-01"
                  value={formData.batch_number} onChange={handleChange} required 
                  className={`w-full p-3 rounded-xl border outline-none focus:ring-2 ${isDark ? "bg-[#0f0f0f] border-gray-700 text-white focus:ring-blue-900" : "bg-gray-50 border-gray-200 focus:ring-blue-100"}`} 
                />
              </div>

              {/* Stock */}
              <div>
                <label className="flex items-center gap-2 mb-2 text-sm font-semibold text-gray-500 uppercase">
                  <Layers size={16} /> Initial Stock (Units)
                </label>
                <input 
                  type="number" name="stock_quantity" placeholder="0"
                  value={formData.stock_quantity} onChange={handleChange} required 
                  className={`w-full p-3 rounded-xl border outline-none focus:ring-2 ${isDark ? "bg-[#0f0f0f] border-gray-700 text-white focus:ring-blue-900" : "bg-gray-50 border-gray-200 focus:ring-blue-100"}`} 
                />
              </div>

              {/* Price */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-500 uppercase">Unit Price (₹)</label>
                <input 
                  type="number" step="0.01" name="price" placeholder="0.00"
                  value={formData.price} onChange={handleChange} required 
                  className={`w-full p-3 rounded-xl border font-bold outline-none focus:ring-2 ${isDark ? "bg-[#0f0f0f] border-gray-700 text-green-400 focus:ring-green-900" : "bg-green-50 border-green-100 text-green-700 focus:ring-green-100"}`} 
                />
              </div>

              {/* Expiry */}
              <div>
                <label className="flex items-center gap-2 mb-2 text-sm font-semibold text-gray-500 uppercase">
                  <Calendar size={16} /> Expiry Date
                </label>
                <input 
                  type="date" name="expiry_date" 
                  value={formData.expiry_date} onChange={handleChange} required 
                  className={`w-full p-3 rounded-xl border outline-none focus:ring-2 ${isDark ? "bg-[#0f0f0f] border-gray-700 text-white focus:ring-red-900" : "bg-gray-50 border-gray-200 focus:ring-red-50"}`} 
                />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button type="button" onClick={() => navigate(-1)} className={`flex-1 p-4 rounded-xl font-bold border ${isDark ? "border-gray-700 text-gray-400 hover:bg-gray-800" : "border-gray-200 text-gray-500 hover:bg-gray-100"}`}>
              Discard
            </button>
            <button
              type="submit" disabled={loading}
              className={`flex-2 p-4 rounded-xl font-bold text-white shadow-lg flex items-center justify-center gap-2 transition-transform active:scale-95 ${loading ? "opacity-70" : ""}`}
              style={{ backgroundColor: primaryBlue, flex: 2 }}
            >
              {loading ? <Loader2 className="animate-spin" /> : <Package size={20} />}
              {loading ? "Adding to Stock..." : "Add Medicine to Inventory"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}