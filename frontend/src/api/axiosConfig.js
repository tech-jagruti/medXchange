import axios from "axios";
import { useNavigate } from "react-router-dom";

const api = axios.create({
baseURL: "https://medxchange-akx0.onrender.com/api",
});

// Get token from localStorage - unify to 'token' key
const getToken = () => {
  return localStorage.getItem("token") || 
         localStorage.getItem("distributorToken") ||
         localStorage.getItem("buyerToken") ||
         localStorage.getItem("adminToken");
};

// Request interceptor - add auth token
api.interceptors.request.use(
  (config) => {
    const token = getToken();
    
    // If no token found, store the original request
    if (!token) {
      console.warn("No authentication token found in localStorage");
      // Don't block the request - let it proceed and let backend handle 403
    } else {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Unauthorized - clear tokens and redirect to login
      localStorage.clear(); 
      window.location.href = "/login";
    } else if (error.response?.status === 403) {
      // Forbidden - might be no token or invalid role
      console.error("Access forbidden:", error.response?.data?.error);
    }
    return Promise.reject(error);
  }
);

export default api;

