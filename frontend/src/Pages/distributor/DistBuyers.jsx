import { useState, useContext, useEffect } from "react";
import { Search, Filter, Mail, Phone, MapPin, Edit2, Trash2, Plus, Download, Loader2 } from "lucide-react";
import { DistThemeContext } from "../../layouts/DistributorLayout.jsx";
import API from "../../api/axiosConfig";
import { useToast } from "../../hooks/useToast";

export default function DistBuyers() {
  const { isDark } = useContext(DistThemeContext);
  const toast = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [stats, setStats] = useState({ total_orders: 0, pending_fulfillment: 0, total_revenue: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const res = await API.get('/distributor/orders/dashboard');
        setStats(res.data); 
      } catch (err) {
        console.error("Stats Fetch Error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  const handleExportCSV = async () => {
    try {
      const response = await API.get('/distributor/reports/export-csv', {
        responseType: 'blob',
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'Sales_Report.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      toast.error("Export failed!");
    }
  };

  // Gradient style
  const gradientStyle = isDark ? { background: "#59C1BD" } : { background: "#0D4C92" };

  if (loading) return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin text-blue-500" /></div>;

  return (
    <div className={`min-h-screen ${isDark ? "bg-[#0a0a0a]" : "bg-gray-50"} p-8`}>
      {/* HEADER */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h2 className={`text-3xl font-bold ${isDark ? "text-white" : "text-gray-900"}`}>Buyers Analytics</h2>
          <p className="text-gray-500">Real-time data from your buyer orders</p>
        </div>
        <button onClick={handleExportCSV} className="flex items-center gap-2 px-6 py-3 rounded-lg font-semibold text-white hover:opacity-90" style={gradientStyle}>
          <Download className="w-5 h-5" /> Export Sales CSV
        </button>
      </div>

      {/* STATS CARDS (Using Backend Data) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className={`${isDark ? "bg-[#1a1a1a] border-gray-800" : "bg-white border-gray-200"} p-6 rounded-xl border`}>
          <div className="text-4xl font-bold text-blue-500">{stats.total_orders}</div>
          <p className="text-gray-500">Total Orders Received</p>
        </div>
        <div className={`${isDark ? "bg-[#1a1a1a] border-gray-800" : "bg-white border-gray-200"} p-6 rounded-xl border`}>
          <div className="text-4xl font-bold text-orange-500">{stats.pending_fulfillment}</div>
          <p className="text-gray-500">Pending Fulfillment</p>
        </div>
        <div className={`${isDark ? "bg-[#1a1a1a] border-gray-800" : "bg-white border-gray-200"} p-6 rounded-xl border`}>
          <div className="text-4xl font-bold text-green-500">₹{parseFloat(stats.total_revenue || 0).toLocaleString()}</div>
          <p className="text-gray-500">Total Revenue Collected</p>
        </div>
      </div>

      <div className={`${isDark ? "bg-[#1a1a1a] border-gray-800" : "bg-white border-gray-200"} p-6 rounded-xl border mb-6`}>
         <div className="relative">
            <Search className="absolute left-3 top-3 w-5 h-5 text-gray-500" />
            <input type="text" placeholder="Search buyers..." className={`w-full pl-10 pr-4 py-3 rounded-lg border ${isDark ? "bg-[#0f0f0f] border-gray-700 text-white" : "bg-gray-50 border-gray-200"}`} />
         </div>
      </div>
      
      <p className="text-center text-gray-500 italic">Individual buyer details will be fetched from 'users' table joined with 'buyer_orders'.</p>
    </div>
  );
}