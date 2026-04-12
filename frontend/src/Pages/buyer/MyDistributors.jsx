import React, { useState, useEffect } from "react";
import { Store, Phone, Mail, MapPin, Building, Calendar, Loader2 } from "lucide-react";
import API from "../../api/axiosConfig";
import { useNavigate } from "react-router-dom";

const MyDistributors = () => {
  const [connections, setConnections] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const themeColor = "#016B61";

  useEffect(() => {
    const fetchConnections = async () => {
      try {
        const res = await API.get("/buyer/connections/my-connections");
        if (res.data.success) {
          // Filter only accepted connections
          setConnections(res.data.data.filter(c => c.status === "accepted"));
        }
      } catch (err) {
        console.error("Error fetching connections:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchConnections();
  }, []);

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="animate-spin text-[#016B61]" size={40} />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div>
        <h1 className="text-3xl font-bold text-slate-800">My Distributors</h1>
        <p className="text-slate-500 mt-2">Manage and view details of your connected wholesale partners.</p>
      </div>

      {connections.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {connections.map((conn) => (
            <div 
              key={conn.id}
              className="bg-white rounded-[2rem] p-8 shadow-sm border border-slate-100 hover:shadow-xl hover:border-[#016B61]/20 transition-all duration-500 group relative overflow-hidden"
              onClick={() => navigate(`/buyer/distributor/${conn.distributor_profile_id}/products`)}
            >
              {/* Decorative Background Element */}
              <div className="absolute -top-10 -right-10 w-32 h-32 bg-[#016B61]/5 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700" />
              
              <div className="flex items-start justify-between mb-6">
                <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-[#016B61] flex items-center justify-center group-hover:bg-[#016B61] group-hover:text-white transition-all duration-300 shadow-sm">
                  <Store size={28} />
                </div>
                <span className="px-4 py-1.5 rounded-full text-xs font-bold bg-green-100 text-green-700 border border-green-200">
                  Connected
                </span>
              </div>

              <h3 className="text-xl font-bold text-slate-900 mb-2 group-hover:text-[#016B61] transition-colors">
                {conn.company_name}
              </h3>
              
              <div className="space-y-4 mt-6">
                <div className="flex items-center gap-3 text-slate-600">
                  <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center text-slate-400">
                    <Building size={16} />
                  </div>
                  <span className="text-sm font-medium">{conn.distributor_name}</span>
                </div>

                <div className="flex items-center gap-3 text-slate-600 text-sm">
                  <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center text-slate-400">
                    <Phone size={16} />
                  </div>
                  <span className="font-medium">{conn.phone || "Not provided"}</span>
                </div>

                <div className="flex items-start gap-3 text-slate-600 text-sm">
                  <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center text-slate-400 mt-0.5">
                    <MapPin size={16} />
                  </div>
                  <span className="font-medium leading-relaxed">{conn.address || "No address details"}</span>
                </div>

                <div className="flex items-center gap-3 text-slate-400 text-xs pt-2 border-t border-slate-50">
                  <Calendar size={14} />
                  <span>Partner since {new Date(conn.created_at).toLocaleDateString()}</span>
                </div>
              </div>

              <div className="mt-8 pt-4">
                <button 
                  className="w-full py-3 bg-slate-900 text-white rounded-xl font-bold text-sm tracking-wide hover:bg-[#016B61] transform hover:-translate-y-1 transition-all duration-300 shadow-lg shadow-slate-200"
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(`/buyer/distributor/${conn.distributor_profile_id}/products`);
                  }}
                >
                  View Products Catalog
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-[2.5rem] p-20 text-center border-2 border-dashed border-slate-200">
          <div className="w-24 h-24 rounded-full bg-slate-50 flex items-center justify-center mx-auto mb-6">
            <Store className="text-slate-300" size={48} />
          </div>
          <h2 className="text-2xl font-bold text-slate-800 mb-2">No Connections Yet</h2>
          <p className="text-slate-500 max-w-sm mx-auto mb-10">
            You haven't established any business connections with distributors yet.
          </p>
          <button 
            onClick={() => navigate("/buyer/marketplace")}
            className="px-10 py-4 bg-[#016B61] text-white rounded-2xl font-extrabold text-sm uppercase tracking-widest hover:bg-[#01534b] shadow-xl shadow-[#016B61]/20 transition-all hover:-translate-y-1"
          >
            Explore Marketplace
          </button>
        </div>
      )}
    </div>
  );
};

export default MyDistributors;
