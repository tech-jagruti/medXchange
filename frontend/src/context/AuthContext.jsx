import React, { createContext, useState, useEffect, useContext } from 'react';
import API from '../api/axiosConfig';

const API_URL = "/auth";
const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem("token") || localStorage.getItem("buyerToken") || localStorage.getItem("adminToken"));
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserProfile = async () => {
      const storedToken = localStorage.getItem("token") || localStorage.getItem("buyerToken") || localStorage.getItem("adminToken");
      if (!storedToken) {
        setLoading(false);
        return;
      }

      try {
        const res = await API.get(`${API_URL}/profile`);
        
        if (res.data) {
          const userData = {
            id: res.data.id,
            full_name: res.data.full_name,
            email: res.data.email,
            role: res.data.role,
            store_name: res.data.store_name || "",
            phone: res.data.phone || "",
            address: res.data.address || ""
          };
          setUser(userData);
          
          localStorage.setItem("userName", res.data.full_name || "");
          localStorage.setItem("userData", JSON.stringify(userData));
        }
      } catch (error) {
        console.error("Error fetching user profile:", error);
        const cachedUser = localStorage.getItem("userData");
        if (cachedUser) {
          try {
            setUser(JSON.parse(cachedUser));
          } catch (e) {
            console.error("Error parsing cached user:", e);
          }
        }
      } finally {
        setLoading(false);
      }
    };

    fetchUserProfile();
  }, []);

  const login = (jwt, role = "buyer") => {
    localStorage.setItem("token", jwt);
    localStorage.setItem("userRole", role);
    setToken(jwt);
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("adminToken");
    localStorage.removeItem("buyerToken");
    localStorage.removeItem("userData");
    localStorage.removeItem("userName");
    localStorage.removeItem("userRole");
    setToken(null);
    setUser(null);
  };

  const updateUser = (userData) => {
    setUser(userData);
    localStorage.setItem("userName", userData.full_name || "");
    localStorage.setItem("userData", JSON.stringify(userData));
  };

  return (
    <AuthContext.Provider value={{ 
      token, 
      user,
      loading,
      isAuthenticated: !!token, 
      login, 
      logout,
      updateUser
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
