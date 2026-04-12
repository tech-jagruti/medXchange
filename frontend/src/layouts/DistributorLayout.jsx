import React, { useState, createContext } from "react";
import { Outlet } from "react-router-dom";
import DistNavbar from "../components/distributor/DistNavbar.jsx";

export const DistThemeContext = createContext();

export default function DistributorLayout() {
  const [isDark, setIsDark] = useState(false);

  const onToggleDark = () => {
    setIsDark(!isDark);
  };

  return (
    
    <DistThemeContext.Provider value={{ isDark, onToggleDark }}>
      <div className={isDark ? "bg-[#121212] min-h-screen" : "bg-gray-100 min-h-screen"}>
        <DistNavbar isDark={isDark} onToggleDark={onToggleDark} />
        <Outlet />
      </div>
    </DistThemeContext.Provider>
  );
}
