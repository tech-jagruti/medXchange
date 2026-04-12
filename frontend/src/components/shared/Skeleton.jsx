import React from 'react';

const Skeleton = ({ className, width, height, variant = 'rect' }) => {
  const baseClass = "animate-pulse bg-gray-200";
  const variantClass = variant === 'circle' ? 'rounded-full' : 'rounded-lg';
  
  return (
    <div 
      className={`${baseClass} ${variantClass} ${className}`}
      style={{ width, height }}
    />
  );
};

export default Skeleton;
