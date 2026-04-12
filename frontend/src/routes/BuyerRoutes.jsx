import { Routes, Route } from "react-router-dom";
import AnimatedPage from "../components/shared/AnimatedPage.jsx";
import { CartProvider } from '../context/CartContext';
import BuyerLayout from "../layouts/BuyerLayout";
import DistributorProducts from '../Pages/buyer/DistributorProducts';
import BuyerDashboard from "../Pages/buyer/BuyerDashboard";
import Marketplace from "../Pages/buyer/MarketPlace";
import Medicines from "../Pages/buyer/Medicines";
import Cart from "../components/buyer/Cart";
import Orders from "../Pages/buyer/Orders";
import OrderDetails from "../Pages/buyer/OrderDetails";
import Notifications from "../Pages/buyer/Notifications";
import MyDistributors from "../Pages/buyer/MyDistributors";

const BuyerRoutes = () => {
  return (
    <CartProvider>
    <Routes>
      <Route element={<BuyerLayout />}>
        <Route index element={<AnimatedPage><BuyerDashboard /></AnimatedPage>} />
        
        <Route path="dashboard" element={<AnimatedPage><BuyerDashboard /></AnimatedPage>} />
        <Route path="marketplace" element={<AnimatedPage><Marketplace /></AnimatedPage>} />
        <Route path="connections" element={<AnimatedPage><MyDistributors /></AnimatedPage>} />
        <Route path="medicines" element={<AnimatedPage><Medicines /></AnimatedPage>} />
        <Route path="cart" element={<AnimatedPage><Cart /></AnimatedPage>} />
        <Route path="orders" element={<AnimatedPage><Orders /></AnimatedPage>} />
        <Route path="orders/:id" element={<AnimatedPage><OrderDetails /></AnimatedPage>} />
        <Route path="notifications" element={<AnimatedPage><Notifications /></AnimatedPage>} />
        
        {/* Distributor routes - both singular and plural */}
        <Route path="distributor/:distributorId/products" element={<AnimatedPage><DistributorProducts /></AnimatedPage>} />
        <Route path="distributors/:distributorId/products" element={<AnimatedPage><DistributorProducts /></AnimatedPage>} />
        
        <Route path="*" element={<AnimatedPage><BuyerDashboard /></AnimatedPage>} />
      </Route>
    </Routes>
    </CartProvider>
  );
};

export default BuyerRoutes;
