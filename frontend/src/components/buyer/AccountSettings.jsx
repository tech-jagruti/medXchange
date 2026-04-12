import React, { useState, useEffect } from "react";
import { X, Save, Mail, Phone, MapPin, Building2, User } from "lucide-react";
import API from "../../api/axiosConfig";
import { useToast } from "../../hooks/useToast";
import ConfirmationModal from "../common/ConfirmationModal";

const API_URL = "/auth";

export default function AccountSettings({ isOpen, onClose, userData, onUpdateUser }) {
  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    store_name: "",
    phone: "",
    address: ""
  });

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const toast = useToast();
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const getToken = () =>
    localStorage.getItem("token") ||
    localStorage.getItem("buyerToken") ||
    localStorage.getItem("adminToken");

  useEffect(() => {
    if (isOpen) fetchProfile();
  }, [isOpen]);

  const fetchProfile = async () => {
    setFetching(true);
    setError("");
    try {
      const response = await API.get(`${API_URL}/profile`);
      if (response.data) {
        setFormData({
          full_name: response.data.full_name || "",
          email: response.data.email || "",
          store_name: response.data.store_name || "",
          phone: response.data.phone || "",
          address: response.data.address || ""
        });
        if (onUpdateUser) onUpdateUser(response.data);
      }
    } catch (err) {
      setError(err.response?.data?.error || "Failed to load profile");
    } finally {
      setFetching(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setError("");
    setSuccess("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      const response = await API.put(`${API_URL}/profile`, {
        store_name: formData.store_name,
        phone: formData.phone,
        address: formData.address
      });
      if (response.data.success) {
        setSuccess("Profile updated successfully!");
        setFormData({
          full_name: response.data.full_name,
          email: response.data.email,
          store_name: response.data.store_name || "",
          phone: response.data.phone || "",
          address: response.data.address || ""
        });
        if (onUpdateUser) onUpdateUser(response.data);
        localStorage.setItem("userName", response.data.full_name);
        localStorage.setItem("userData", JSON.stringify(response.data));
        setTimeout(() => { onClose(); setSuccess(""); }, 1500);
      }
    } catch (err) {
      setError(err.response?.data?.error || err.response?.data?.message || "Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const themeColor = "#016B61";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl max-h-[90vh] overflow-y-auto">

        {/* Header */}
        <div className="px-6 py-5 flex justify-between items-center border-b sticky top-0 bg-white z-10">
          <div>
            <h3 className="text-lg font-semibold text-gray-800">Account Settings</h3>
            <p className="text-sm text-gray-400 mt-0.5">Manage your profile & preferences</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1.5 hover:bg-gray-100 rounded-lg transition-all">
            <X size={20} />
          </button>
        </div>

        {/* Alerts */}
        {error && (
          <div className="mx-6 mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}
        {success && (
          <div className="mx-6 mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
            <p className="text-sm text-green-600">{success}</p>
          </div>
        )}

        {fetching ? (
          <div className="p-16 flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2" style={{ borderColor: themeColor }}></div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-5">

            {/* Full Name + Email - READ ONLY */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs text-gray-500 font-medium">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-300" size={16} />
                  <input
                    type="text"
                    name="full_name"
                    readOnly
                    className="w-full pl-9 pr-3 py-2.5 border border-gray-100 rounded-xl bg-gray-50 text-gray-400 cursor-not-allowed text-sm"
                    value={formData.full_name}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs text-gray-500 font-medium">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-300" size={16} />
                  <input
                    type="email"
                    name="email"
                    readOnly
                    className="w-full pl-9 pr-3 py-2.5 border border-gray-100 rounded-xl bg-gray-50 text-gray-400 cursor-not-allowed text-sm"
                    value={formData.email}
                  />
                </div>
              </div>
            </div>

            {/* Store Name */}
            <div className="space-y-1.5">
              <label className="block text-xs text-gray-500 font-medium">Pharmacy / Store Name</label>
              <div className="relative">
                <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                <input
                  type="text"
                  name="store_name"
                  className="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#016B61]/20 focus:border-[#016B61] outline-none transition-all text-sm text-gray-700 bg-white"
                  value={formData.store_name}
                  onChange={handleChange}
                  placeholder="Enter your store name"
                />
              </div>
            </div>

            {/* Phone */}
            <div className="space-y-1.5">
              <label className="block text-xs text-gray-500 font-medium">Mobile Number</label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                <input
                  type="tel"
                  name="phone"
                  className="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#016B61]/20 focus:border-[#016B61] outline-none transition-all text-sm text-gray-700 bg-white"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="Enter your mobile number"
                />
              </div>
            </div>

            {/* Address */}
            <div className="space-y-1.5">
              <label className="block text-xs text-gray-500 font-medium">Primary Delivery Address</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3 text-gray-400" size={16} />
                <textarea
                  name="address"
                  rows="3"
                  className="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#016B61]/20 focus:border-[#016B61] outline-none transition-all text-sm text-gray-700 resize-none bg-white"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="Complete shipping address"
                />
              </div>
            </div>

            {/* Buttons */}
            <div className="pt-2 space-y-3">
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-2.5 text-sm text-gray-500 bg-gray-100 rounded-xl hover:bg-gray-200 transition-all font-medium"
                >
                  Discard
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 py-2.5 text-sm text-white rounded-xl flex items-center justify-center gap-2 transition-all hover:opacity-90 disabled:opacity-50 font-medium"
                  style={{ backgroundColor: themeColor }}
                >
                  {loading ? "Updating..." : (<><Save size={16} /> Save Changes</>)}
                </button>
              </div>

              <div className="pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsDeleteModalOpen(true)}
                  disabled={loading}
                  className="w-full py-2.5 text-sm text-red-600 bg-red-50 rounded-xl hover:bg-red-100 transition-all font-bold flex items-center justify-center gap-2"
                >
                  <X size={16} /> Delete My Account
                </button>
              </div>
            </div>

          </form>
        )}
      </div>

      <ConfirmationModal 
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={async () => {
            try {
              setLoading(true);
              const res = await API.delete("/auth/delete-account");
              if (res.data.success) {
                toast.success("Account deleted successfully.");
                localStorage.clear();
                window.location.href = "/login";
              }
            } catch (err) {
              setError(err.response?.data?.error || "Failed to delete account");
            } finally {
              setLoading(false);
              setIsDeleteModalOpen(false);
            }
        }}
        title="Delete Account?"
        message="Are you sure you want to delete your account? This action is permanent and will delete all your orders, addresses, and profile data."
        confirmText="Delete Permanently"
        type="danger"
      />
    </div>
  );
}