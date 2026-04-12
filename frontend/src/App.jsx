import { Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import "./index.css";

import PublicRoutes from "./routes/PublicRoutes.jsx";
import DistributorRoutes from "./routes/DistributorRoutes.jsx";
import BuyerRoutes from "./routes/BuyerRoutes.jsx";
import AdminRoutes from "./routes/AdminRoutes.jsx";
import ProtectedRoute from "./components/shared/ProtectedRoute.jsx";

function App() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        {/* Public Routes */}
        <Route path="/*" element={<PublicRoutes />} />
        
        {/* Protected Distributor Routes */}
        <Route element={<ProtectedRoute allowedRole="distributor" />}>
          <Route path="/distributor/*" element={<DistributorRoutes />} />
        </Route>

        {/* Protected Buyer Routes */}
        <Route element={<ProtectedRoute allowedRole="buyer" />}>
          <Route path="/buyer/*" element={<BuyerRoutes />} />
        </Route>

        {/* Protected Admin Routes */}
        <Route element={<ProtectedRoute allowedRole="admin" />}>
          <Route path="/admin/*" element={<AdminRoutes />} />
        </Route>
      </Routes>
    </AnimatePresence>
  );
}

export default App;
