import React, { useState, useEffect } from "react";
import { Search, Store, MapPin, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import API from "../../api/axiosConfig";
import { useToast } from "../../hooks/useToast";
import Skeleton from "../../components/shared/Skeleton";

const Marketplace = () => {
  const [distributors, setDistributors] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [connections, setConnections] = useState([]);
   const navigate = useNavigate();
  const toast = useToast();

  const fetchConnections = async () => {
    try {
      const res = await API.get("/buyer/connections/my-connections");
      if (res.data.success) setConnections(res.data.data);
    } catch (err) {
      console.error("Error fetching connections:", err);
    }
  };

  useEffect(() => {
    const getDists = async () => {
      try {
        const res = await API.get("/buyer/distributors");
        if (res.data.success) setDistributors(res.data.data);
        await fetchConnections();
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    getDists();
  }, []);

  const handleConnect = async (e, distributorId) => {
    e.stopPropagation();
    try {
      const res = await API.post("/buyer/connections/request", { distributor_id: distributorId });
      if (res.data.success) {
        toast.success("Request sent!");
        setConnections(prev => [...prev, { distributor_profile_id: distributorId, status: 'pending' }]);
      }
    } catch (err) {
      const msg = err.response?.data?.error || err.response?.data?.message || "Failed to send request";
      toast.error(msg);
    }
  };

  const filteredDistributors = distributors.filter((d) =>
    d.company_name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getConnectionStatus = (distributorId) => {
    return connections.find(c => c.distributor_profile_id === distributorId);
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  if (loading) {
    return (
      <div className="max-w-[1400px] mx-auto space-y-10 pb-20 p-4">
        <Skeleton className="h-48 w-full rounded-[2.5rem]" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="p-6 rounded-2xl bg-white border border-slate-100 shadow-sm space-y-4">
              <Skeleton className="h-12 w-12 rounded-xl" />
              <Skeleton className="h-6 w-3/4 rounded-lg" />
              <Skeleton className="h-4 w-1/2 rounded-lg" />
              <div className="pt-4 border-t border-slate-50 flex justify-between">
                <Skeleton className="h-4 w-20 rounded-lg" />
                <Skeleton className="h-8 w-24 rounded-full" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1400px] mx-auto space-y-10 pb-20 p-4">
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-slate-900 rounded-2xl sm:rounded-[2.5rem] p-6 md:p-12 shadow-2xl relative overflow-hidden"
      >
        <h1 className="text-3xl md:text-4xl font-extrabold text-white mb-4 tracking-tight">
          Find the Best <span className="text-[#2DD4BF]">Medical Supplies</span>
        </h1>
        <div className="relative max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
          <input
            type="text"
            placeholder="Search by distributor name..."
            className="w-full pl-12 pr-4 py-4 rounded-2xl bg-slate-800 text-white outline-none focus:ring-2 focus:ring-[#016B61] transition-all"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </motion.div>

      {/* Distributors Grid */}
      <motion.section 
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
      >
        {filteredDistributors.map((d) => {
          const conn = getConnectionStatus(d.id);
          return (
            <motion.div
              key={d.id}
              variants={itemVariants}
              whileHover={{ y: -5, shadow: "0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)" }}
              className="group cursor-pointer p-6 rounded-2xl border-2 border-transparent bg-white shadow-sm hover:border-slate-200 transition-all duration-300"
              onClick={() => navigate(`/buyer/distributor/${d.id}/products`)}
            >
              <div className="flex flex-col h-full">
                <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-500 group-hover:bg-[#016B61]/10 group-hover:text-[#016B61] flex items-center justify-center mb-4 transition-colors">
                  <Store size={24} />
                </div>

                <h3 className="font-bold text-slate-900 text-lg leading-tight mb-2">
                  {d.company_name}
                </h3>

                <div className="flex items-start gap-1 text-slate-500 text-sm mb-4">
                  <MapPin size={14} className="mt-1 shrink-0" />
                  <span className="line-clamp-2">{d.address || "Address not available"}</span>
                </div>

                <div className="mt-auto pt-4 flex items-center justify-between border-t border-slate-50">
                  <div className="flex items-center text-[#016B61] font-bold text-xs uppercase tracking-wider opacity-0 group-hover:opacity-100 transition-opacity">
                    View Catalog <ArrowRight size={14} className="ml-2" />
                  </div>

                  {conn ? (
                    <span className={`px-4 py-1.5 rounded-full text-xs font-bold ${
                      conn.status === 'accepted'
                        ? 'bg-green-100 text-green-700'
                        : conn.status === 'rejected'
                        ? 'bg-red-100 text-red-700'
                        : 'bg-amber-100 text-amber-700'
                    }`}>
                      {conn.status === 'accepted' ? 'Connected' : conn.status === 'rejected' ? 'Rejected' : 'Pending'}
                    </span>
                  ) : (
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={(e) => handleConnect(e, d.id)}
                      className="bg-[#016B61] text-white px-4 py-1.5 rounded-full text-xs font-bold hover:bg-[#01534b] transition-colors"
                    >
                      Connect
                    </motion.button>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </motion.section>
    </div>
  );
};

export default Marketplace;