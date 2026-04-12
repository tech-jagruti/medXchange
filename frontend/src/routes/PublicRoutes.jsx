import { Routes, Route } from "react-router-dom";
import { useState } from "react";
import AnimatedPage from "../components/shared/AnimatedPage.jsx";
import Navbar from "../components/public/Navbar/Navbar.jsx";
import Footer from "../components/public/Footer/Footer.jsx";
import Home from "../Pages/public/Home.jsx";
import About from "../Pages/public/About.jsx";
import Contact from "../Pages/public/Contact.jsx";
import RegisterChoice from "../Auth/Register/RegisterChoice.jsx";
import RegisterDistributor from "../Auth/Register/RegisterDistributor.jsx";
import RegisterMedical from "../Auth/Register/RegisterMedical.jsx";
import Login from "../Auth/Login/Login.jsx";

function PublicRoutes() {
  const [dark, setDark] = useState(false);

  return (
    <>
      <Navbar dark={dark} setDark={setDark} />

      <Routes>
        <Route path="/" element={<AnimatedPage><Home dark={dark} /></AnimatedPage>} />
        <Route path="/about" element={<AnimatedPage><About dark={dark} /></AnimatedPage>} />
        <Route path="/contact" element={<AnimatedPage><Contact dark={dark} /></AnimatedPage>} />
        <Route path="/register-choice" element={<AnimatedPage><RegisterChoice dark={dark} /></AnimatedPage>} />
        <Route path="/register/distributor" element={<AnimatedPage><RegisterDistributor dark={dark} /></AnimatedPage>} />
        <Route path="/register/medical" element={<AnimatedPage><RegisterMedical dark={dark} /></AnimatedPage>} />
        <Route path="/login" element={<AnimatedPage><Login dark={dark} /></AnimatedPage>} />
      </Routes>

      <Footer dark={dark} />
    </>
  );
}

export default PublicRoutes;
