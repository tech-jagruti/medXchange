import React from 'react';

const Loader = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] w-full">
      {/* Spinning Circle */}
      <div className="relative">
        <div className="h-16 w-16 rounded-full border-4 border-gray-200 border-t-primary animate-spin"></div>
        
        {/* Center Pulse Effect (Optional) */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-8 w-8 bg-primary/10 rounded-full animate-pulse"></div>
      </div>
      
      {/* Loading Text */}
      <div className="mt-4 flex flex-col items-center">
        <h2 className="text-lg font-semibold text-gray-700 tracking-wide">
          Loading Medicines...
        </h2>
        <p className="text-sm text-gray-400 animate-pulse">
          Please wait a moment
        </p>
      </div>
    </div>
  );
};

export default Loader;