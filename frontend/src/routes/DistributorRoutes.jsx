import { Routes, Route } from "react-router-dom";
import AnimatedPage from "../components/shared/AnimatedPage.jsx";

import DistributorLayout from "../layouts/DistributorLayout.jsx";
import Distributordashboard from "../Pages/distributor/Distributordashboard.jsx";
import DistMedicines from "../Pages/distributor/DistMedicines.jsx";
import DistOrders from "../Pages/distributor/DistOrders.jsx";
import DistBuyers from "../Pages/distributor/Buyers.jsx";
import DistRequests from "../Pages/distributor/ConnectionRequests.jsx";
import DistAddMedicine from "../Pages/distributor/DistAddMedi.jsx";

export default function DistributorRoutes() {
  return (
    <Routes>
      {/* Parent Layout */}
      <Route element={<DistributorLayout />}>

        {/* /distributor */}
        <Route index element={<AnimatedPage><Distributordashboard /></AnimatedPage>} />

        {/* /distributor/distmedicines */}
        <Route path="distmedicines" element={<AnimatedPage><DistMedicines /></AnimatedPage>} />

        {/* /distributor/orders */}
        <Route path="orders" element={<AnimatedPage><DistOrders /></AnimatedPage>} />

        {/* /distributor/buyers */}
        <Route path="buyers" element={<AnimatedPage><DistBuyers /></AnimatedPage>} />

        {/* /distributor/connection-requests */}
        <Route path="connection-requests" element={<AnimatedPage><DistRequests /></AnimatedPage>} />

        {/* /distributor/medicines/add */}
        <Route path="medicines/add" element={<AnimatedPage><DistAddMedicine /></AnimatedPage>} />

      </Route>
    </Routes>
  );
}
