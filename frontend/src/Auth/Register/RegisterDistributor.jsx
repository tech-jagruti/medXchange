import React, { useState } from "react";
import API from "../../api/axiosConfig";
import { useNavigate } from "react-router-dom";
import { useToast } from "../../hooks/useToast";

export default function RegisterDistributor({ dark }) {
   const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const toast = useToast();
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    companyName: "",
    gstNumber: "",
    drugLicense: "",
    address: "",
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

    setLoading(true);
    try {
      const payload = {
        full_name: formData.fullName,
        email: formData.email,
        password: formData.password,
        role: "distributor", 
        company_name: formData.companyName,
        phone: formData.phone,
        license_number: formData.drugLicense,
        address: formData.address,
        gst_number: formData.gstNumber
      };

      console.log("Sending data to backend:", payload);

      const response = await API.post("/auth/register", payload);

      if (response.data.success) {
        toast.success("Registration Successful!");
        navigate("/login");
      }
    } catch (err) {
      // Backend se aane wali error message display karna
      const errorMsg = err.response?.data?.message || err.response?.data?.error || "Registration failed";
      console.error("Full Error Response:", err.response?.data);
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className={`min-h-screen py-16 px-6 flex justify-center transition-all duration-500
        ${dark ? "bg-[#0D1B2A]" : "bg-[#F7FFFE]"}
      `}
    >
      <div
        className={`w-full max-w-3xl p-8 rounded-2xl shadow-lg border
          ${dark ? "bg-[#112B3C] border-[#59C1BD]" : "bg-white border-[#0D4C92]/20"}
        `}
      >
        <h2
          className={`text-3xl font-bold text-center mb-8
            ${dark ? "text-[#CFF5E7]" : "text-[#0D4C92]"}
          `}
        >
          Register as Distributor
        </h2>

        <form className="grid grid-cols-1 sm:grid-cols-2 gap-6" onSubmit={handleSubmit}>
          {/* Full Name */}
          <div className="col-span-1 sm:col-span-2">
            <label className={`block mb-1 ${dark ? "text-[#CFF5E7]" : "text-gray-700"}`}>Full Name</label>
            <input
              type="text" name="fullName" value={formData.fullName} onChange={handleChange} required
              className={`w-full p-3 rounded-lg border outline-none ${dark ? "bg-[#0D1B2A] border-[#59C1BD] text-white" : "bg-white border-gray-300"}`}
              placeholder="Enter your full name"
            />
          </div>

          {/* Email */}
          <div>
            <label className={`block mb-1 ${dark ? "text-[#CFF5E7]" : "text-gray-700"}`}>Email Address</label>
            <input
              type="email" name="email" value={formData.email} onChange={handleChange} required
              className={`w-full p-3 rounded-lg border outline-none ${dark ? "bg-[#0D1B2A] border-[#59C1BD] text-white" : "bg-white border-gray-300"}`}
              placeholder="Enter your email"
            />
          </div>

          {/* Phone */}
          <div>
            <label className={`block mb-1 ${dark ? "text-[#CFF5E7]" : "text-gray-700"}`}>Phone Number</label>
            <input
              type="text" name="phone" value={formData.phone} onChange={handleChange} required
              className={`w-full p-3 rounded-lg border outline-none ${dark ? "bg-[#0D1B2A] border-[#59C1BD] text-white" : "bg-white border-gray-300"}`}
              placeholder="Enter your phone number"
            />
          </div>

          {/* Password */}
          <div>
            <label className={`block mb-1 ${dark ? "text-[#CFF5E7]" : "text-gray-700"}`}>Password</label>
            <input
              type="password" name="password" value={formData.password} onChange={handleChange} required
              className={`w-full p-3 rounded-lg border outline-none ${dark ? "bg-[#0D1B2A] border-[#59C1BD] text-white" : "bg-white border-gray-300"}`}
              placeholder="Create password"
            />
          </div>

          {/* Confirm Password */}
          <div>
            <label className={`block mb-1 ${dark ? "text-[#CFF5E7]" : "text-gray-700"}`}>Confirm Password</label>
            <input
              type="password" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} required
              className={`w-full p-3 rounded-lg border outline-none ${dark ? "bg-[#0D1B2A] border-[#59C1BD] text-white" : "bg-white border-gray-300"}`}
              placeholder="Re-enter password"
            />
          </div>

          {/* Company Name */}
          <div className="col-span-1 sm:col-span-2">
            <label className={`block mb-1 ${dark ? "text-[#CFF5E7]" : "text-gray-700"}`}>Company Name</label>
            <input
              type="text" name="companyName" value={formData.companyName} onChange={handleChange} required
              className={`w-full p-3 rounded-lg border outline-none ${dark ? "bg-[#0D1B2A] border-[#59C1BD] text-white" : "bg-white border-gray-300"}`}
              placeholder="Enter your company name"
            />
          </div>

          {/* GST Number */}
          <div>
            <label className={`block mb-1 ${dark ? "text-[#CFF5E7]" : "text-gray-700"}`}>GST Number</label>
            <input
              type="text" name="gstNumber" value={formData.gstNumber} onChange={handleChange} required
              className={`w-full p-3 rounded-lg border outline-none ${dark ? "bg-[#0D1B2A] border-[#59C1BD] text-white" : "bg-white border-gray-300"}`}
              placeholder="Enter GST number"
            />
          </div>

          {/* Drug License */}
          <div>
            <label className={`block mb-1 ${dark ? "text-[#CFF5E7]" : "text-gray-700"}`}>Drug License Number</label>
            <input
              type="text" name="drugLicense" value={formData.drugLicense} onChange={handleChange} required
              className={`w-full p-3 rounded-lg border outline-none ${dark ? "bg-[#0D1B2A] border-[#59C1BD] text-white" : "bg-white border-gray-300"}`}
              placeholder="Enter drug license number"
            />
          </div>

          {/* Address */}
          <div className="col-span-1 sm:col-span-2">
            <label className={`block mb-1 ${dark ? "text-[#CFF5E7]" : "text-gray-700"}`}>Full Address</label>
            <textarea
              name="address" value={formData.address} onChange={handleChange} required rows="3"
              className={`w-full p-3 rounded-lg border outline-none ${dark ? "bg-[#0D1B2A] border-[#59C1BD] text-white" : "bg-white border-gray-300"}`}
              placeholder="Enter complete address"
            ></textarea>
          </div>

          {/* Submit */}
          <div className="col-span-1 sm:col-span-2 mt-4">
            <button
              type="submit"
              disabled={loading}
              className={`w-full py-3 rounded-lg text-lg font-semibold shadow-md 
                ${loading ? "opacity-50 cursor-not-allowed" : ""}
                ${dark 
                  ? "bg-linear-to-r from-[#A0E4CB] to-[#59C1BD] text-[#0D4C92]" 
                  : "bg-linear-to-r from-[#0D4C92] to-[#016B61] text-white"}
              `}
            >
              {loading ? "Registering..." : "Register"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}