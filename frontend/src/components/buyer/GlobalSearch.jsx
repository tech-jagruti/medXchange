import React, { useState, useEffect } from "react";
import { Search, X, Package } from "lucide-react";
import API from "../../api/axiosConfig";

export default function GlobalSearch() {
  const [searchTerm, setSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);

  // Debounce search - wait 500ms after typing stops
  useEffect(() => {
    if (!searchTerm.trim()) {
      setSearchResults([]);
      setShowResults(false);
      return;
    }

    const delayDebounce = setTimeout(() => {
      fetchMedicines();
    }, 500);

    return () => clearTimeout(delayDebounce);
  }, [searchTerm]);

  const fetchMedicines = async () => {
    setIsSearching(true);
    try {
      const response = await API.get(
        `/buyer/search?search=${encodeURIComponent(searchTerm)}`
      );

      if (response.data.success) {
        setSearchResults(response.data.data);
        setShowResults(true);
      }
    } catch (error) {
      console.error("Search Error:", error);
    } finally {
      setIsSearching(false);
    }
  };

  const handleClose = () => {
    setShowResults(false);
    setSearchTerm("");
    setSearchResults([]);
  };

  return (
    <div className="relative">
      {/* Search Input */}
      <div className="relative">
        <Search
          className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          size={18}
        />
        <input
          type="text"
          placeholder="Search medicines..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          onFocus={() => searchResults.length > 0 && setShowResults(true)}
          className="w-64 pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#016B61] focus:border-transparent transition-all"
        />
        {searchTerm && (
          <button
            onClick={handleClose}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {/* Search Results Dropdown */}
      {showResults && (
        <div className="absolute top-full mt-2 w-96 bg-white border border-gray-100 shadow-xl rounded-xl z-50 max-h-96 overflow-y-auto">
          {isSearching ? (
            <div className="p-4 text-center text-gray-500">
              <div className="animate-spin w-6 h-6 border-2 border-[#016B61] border-t-transparent rounded-full mx-auto mb-2"></div>
              Searching...
            </div>
          ) : searchResults.length > 0 ? (
            <>
              <div className="px-4 py-2 border-b bg-gray-50">
                <p className="text-xs font-semibold text-gray-500">
                  {searchResults.length} medicine(s) found
                </p>
              </div>
              {searchResults.map((medicine) => (
                <div
                  key={medicine.id}
                  className="px-4 py-3 border-b last:border-b-0 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-lg bg-[#016B61]/10 flex items-center justify-center shrink-0">
                      <Package size={18} className="text-[#016B61]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-bold text-gray-900 truncate">
                        {medicine.name}
                      </h4>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs font-semibold text-[#016B61]">
                          ₹{medicine.price}
                        </span>
                        <span className="text-xs text-gray-300">|</span>
                        <span className="text-xs text-gray-500">
                          Stock: {medicine.stock_quantity}
                        </span>
                      </div>
                      <p className="text-xs text-gray-400 mt-1 truncate">
                        📦 {medicine.distributor_name}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </>
          ) : (
            <div className="p-4 text-center text-gray-500">
              No medicines found for "{searchTerm}"
            </div>
          )}
        </div>
      )}

      {/* Click outside to close */}
      {showResults && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setShowResults(false)}
        />
      )}
    </div>
  );
}
