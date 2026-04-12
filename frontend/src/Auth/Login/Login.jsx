import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../../api/axiosConfig";
import { ImOffice } from "react-icons/im";
import { FaArrowLeft } from "react-icons/fa";
import { useToast } from "../../hooks/useToast";

export default function Login({ dark }) {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const toast = useToast();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await API.post("/auth/login", {
        email,
        password,
      });

      if (response.data.token) {
        const { token, role } = response.data;

        // 1. Sabhi common values save karo
        localStorage.setItem("token", token);
        localStorage.setItem("userRole", role); // Fixing the key name to match ProtectedRoute
        
        // IMPORTANT: ProtectedRoute isi 'user' object ko check karta hai
        localStorage.setItem("user", JSON.stringify({ email, role }));

        // 2. Role based Redirect logic
        // Using window.location.href to force a full app reload so AuthContext initializes fresh.
        if (role === "admin") {
          localStorage.setItem("adminToken", token);
          window.location.href = "/admin/dashboard";
        } 
        else if (role === "distributor") {
          localStorage.setItem("distributorToken", token);
          window.location.href = "/distributor";
        } 
        else if (role === "buyer" || role === "medical") {
          // Buyer ke liye general token aur buyerToken dono set kar rahe hain safety ke liye
          localStorage.setItem("buyerToken", token);
          toast.success("Login successful!");
          window.location.href = "/buyer/dashboard";
        } 
        else {
          toast.error("Unauthorized role access.");
        }
      }
    } catch (err) {
      toast.error(err.response?.data?.error || err.response?.data?.message || "Login failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section
      className={`min-h-screen flex items-center justify-center px-4 py-10 transition-colors duration-500 ${
        dark ? "bg-[#0D1B2A]" : "bg-[#FAFDFC]"
      }`}
    >
      <div
        className={`w-full max-w-md rounded-2xl shadow-xl p-6 sm:p-8 border transition-colors duration-500 ${
          dark ? "bg-[#112B3C] border-[#59C1BD]/40" : "bg-white border-[#0D4C92]/20"
        }`}
      >
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-sm font-medium mb-6"
        >
          <FaArrowLeft
            className={`text-lg ${dark ? "text-[#CFF5E7]" : "text-[#0D4C92]"}`}
          />
          <span className={`${dark ? "text-[#CFF5E7]" : "text-[#0D4C92]"}`}>Back</span>
        </button>

        <div className="text-center mb-8">
          <ImOffice
            className={`mx-auto text-5xl mb-3 ${dark ? "text-[#A0E4CB]" : "text-[#0D4C92]"}`}
          />
          <h2 className={`text-3xl font-extrabold ${dark ? "text-[#CFF5E7]" : "text-[#0D4C92]"}`}>
            Welcome Back
          </h2>
          <p className={`text-sm mt-2 ${dark ? "text-[#A0E4CB]/80" : "text-gray-600"}`}>
            Log in to your medXchange account
          </p>
        </div>


        <form className="space-y-6" onSubmit={handleLogin}>
          <div>
            <label className={`text-sm font-medium ${dark ? "text-[#A0E4CB]" : "text-[#0D4C92]"}`}>
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@example.com"
              className={`w-full mt-2 p-3 rounded-lg border outline-none transition 
                ${dark ? "bg-[#0D1B2A] text-white border-[#59C1BD]/40" : "bg-white border-[#0D4C92]/30"}`}
            />
          </div>

          <div>
            <label className={`text-sm font-medium ${dark ? "text-[#A0E4CB]" : "text-[#0D4C92]"}`}>
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className={`w-full mt-2 p-3 rounded-lg border outline-none transition 
                ${dark ? "bg-[#0D1B2A] text-white border-[#59C1BD]/40" : "bg-white border-[#0D4C92]/30"}`}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full block text-center py-3 rounded-lg font-semibold transition-all duration-300
              ${loading ? "opacity-70 cursor-not-allowed" : "hover:scale-[1.01]"}
              ${dark ? "bg-[#0D4C92] text-white hover:bg-[#0B3C78]" : "bg-[#0D4C92] text-white hover:bg-[#09376D]"}
            `}
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <p className={`text-center text-sm mt-6 ${dark ? "text-[#A0E4CB]" : "text-gray-700"}`}>
          Don’t have an account?{" "}
          <Link
            to="/register-choice"
            className={`font-semibold hover:underline ${dark ? "text-[#59C1BD]" : "text-[#0D4C92]"}`}
          >
            Register here
          </Link>
        </p>
      </div>
    </section>
  );
}