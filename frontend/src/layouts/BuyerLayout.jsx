import React from 'react';
import { Outlet } from 'react-router-dom';
import BuyerNavbar from '../components/buyer/BuyerNavbar';
import DistributorModal from '../components/buyer/DistributorModal';
import { useCart } from '../context/CartContext';

const BuyerLayout = () => {
  const {
    showDistributorModal,
    currentDistributorName,
    pendingItem,
    handleClearCartAndAdd,
    handleCancelAdd
  } = useCart();

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex flex-col transition-colors duration-300">
      <BuyerNavbar />

      {/* Main Content Area */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-10 py-6 sm:py-8 animate-in fade-in duration-500">
        <Outlet />
      </main>

      {/* Distributor Change Modal */}
      <DistributorModal
        isOpen={showDistributorModal}
        currentDistributor={currentDistributorName}
        newDistributor={pendingItem?.distributorName || ''}
        onConfirm={handleClearCartAndAdd}
        onCancel={handleCancelAdd}
      />

      {/* Footer */}
      <footer className="py-8 text-center text-gray-400 text-xs border-t border-gray-100 bg-white">
        &copy; 2024 medXchange - Pharmacy Procurement Platform
      </footer>
    </div>
  );
};

export default BuyerLayout;
