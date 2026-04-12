import React, { useState } from "react";
import api from "../../api/axiosConfig"; // Aapka axios instance
import { useNavigate } from "react-router-dom";
import { useToast } from "../../hooks/useToast";

export default function RegisterMedical({ dark }) {
   const navigate = useNavigate();
  const toast = useToast();
  const [formData, setFormData] = useState({
    full_name: "",      // users table ke liye
    email: "",          // users table ke liye
    password: "",       // users table ke liye
    confirmPassword: "",
    shop_name: "",      // buyer_profiles table ke liye
    owner_name: "",     // buyer_profiles table ke liye
    phone: "",   // buyer_profiles table ke liye
    gst_number: "",     // buyer_profiles table ke liye
    delivery_address: "", // New field
    role: "buyer"       // Fixed role
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      toast.warn("Passwords do not match!");
      return;
    }

    try {
      console.log("Submitting Buyer Registration:", formData);
      const response = await api.post("/auth/register", formData);
      
      if (response.data.success) {
        toast.success("Medical Shop Registered Successfully!");
        navigate("/login");
      }
    } catch (error) {
      const errorMsg = error.response?.data?.message || error.response?.data?.error || "Registration Failed";
      toast.error(errorMsg);
      console.error("Register Error:", error);
    }
  };

  return (
    <section className={`min-h-screen flex justify-center items-center px-2 sm:px-4 py-8 sm:py-10 transition-colors duration-500 ${dark ? "bg-[#0D1B2A] text-white" : "bg-[#FAF0E4] text-gray-900"}`}>
      <div className={`w-full max-w-2xl p-4 sm:p-8 rounded-2xl shadow-2xl ${dark ? "bg-[#1B263B]" : "bg-white"}`}>
        <h2 className={`text-2xl sm:text-3xl font-bold text-center mb-6 sm:mb-8 ${dark ? "text-teal-400" : "text-teal-700"}`}>Medical Shop Registration</h2>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Full Name (User Account) */}
          <div className="md:col-span-2">
            <label className="text-xs font-bold uppercase text-gray-400">Owner Full Name</label>
            <input type="text" name="full_name" required placeholder="John Doe" value={formData.full_name} onChange={handleChange} className="w-full p-3 mt-1 rounded-xl border-gray-100 border outline-none focus:ring-2 focus:ring-teal-100 text-black font-medium" />
          </div>

          {/* Shop Name */}
          <div>
            <label className="text-xs font-bold uppercase text-gray-400">Medical Shop Name</label>
            <input type="text" name="shop_name" required placeholder="LifeLine Pharmacy" value={formData.shop_name} onChange={handleChange} className="w-full p-3 mt-1 rounded-xl border-gray-100 border outline-none focus:ring-2 focus:ring-teal-100 text-black font-medium" />
          </div>

          {/* Phone */}
          <div>
            <label className="text-xs font-bold uppercase text-gray-400">Phone Number</label>
            <input type="tel" name="phone" required maxLength="10" placeholder="9876543210" value={formData.phone} onChange={handleChange} className="w-full p-3 mt-1 rounded-xl border-gray-100 border outline-none focus:ring-2 focus:ring-teal-100 text-black font-medium" />
          </div>

          {/* Email */}
          <div className="md:col-span-2">
            <label className="text-xs font-bold uppercase text-gray-400">Email Address (Login ID)</label>
            <input type="email" name="email" required placeholder="contact@shop.com" value={formData.email} onChange={handleChange} className="w-full p-3 mt-1 rounded-xl border-gray-100 border outline-none focus:ring-2 focus:ring-teal-100 text-black font-medium" />
          </div>

          {/* GST */}
          <div>
            <label className="text-xs font-bold uppercase text-gray-400">GST Number</label>
            <input type="text" name="gst_number" required placeholder="22AAAAA0000A1Z5" value={formData.gst_number} onChange={handleChange} className="w-full p-3 mt-1 rounded-xl border-gray-100 border outline-none focus:ring-2 focus:ring-teal-100 text-black font-medium" />
          </div>

          {/* Password */}
          <div>
            <label className="text-xs font-bold uppercase text-gray-400">Create Password</label>
            <input type="password" name="password" required placeholder="••••••••" value={formData.password} onChange={handleChange} className="w-full p-3 mt-1 rounded-xl border-gray-100 border outline-none focus:ring-2 focus:ring-teal-100 text-black font-medium" />
          </div>

          {/* Pharmacy Address */}
          <div className="md:col-span-2">
            <label className="text-xs font-bold uppercase text-gray-400">Pharmacy Full Address</label>
            <textarea name="delivery_address" required placeholder="Street, Landmark, City, State - Pincode" value={formData.delivery_address} onChange={handleChange} className="w-full p-3 mt-1 rounded-xl border-gray-100 border outline-none focus:ring-2 focus:ring-teal-100 text-black font-medium h-24" />
          </div>

          {/* Confirm Password */}
          <div className="md:col-span-2">
            <label className="text-xs font-bold uppercase text-gray-400">Confirm Password</label>
            <input type="password" name="confirmPassword" required placeholder="••••••••" value={formData.confirmPassword} onChange={handleChange} className="w-full p-3 mt-1 rounded-xl border-gray-100 border outline-none focus:ring-2 focus:ring-teal-100 text-black font-medium" />
          </div>

          <button type="submit" className="md:col-span-2 w-full bg-teal-600 hover:bg-teal-700 text-white py-3 rounded-lg text-lg font-semibold transition">
            Register Medical Shop
          </button>
        </form>
      </div>
    </section>
  );
}