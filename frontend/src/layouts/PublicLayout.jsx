     import { Routes } from "react-router-dom";
     import PublicRoutes from './path/to/PublicRoutes';
     import Navbar from '../components/public/Navbar/Navbar.jsx';
     import Footer from '../components/public/Footer/Footer.jsx';
     import { useState } from "react";

     function App() {
       const [dark, setDark] = useState(false);

       return (
         <BrowserRouter>
           <Navbar dark={dark} setDark={setDark} />
           <Routes>
             {PublicRoutes({ dark, setDark })}  {/* Spread the array */}
           </Routes>
           <Footer dark={dark} />
         </BrowserRouter>
       );
     }
     