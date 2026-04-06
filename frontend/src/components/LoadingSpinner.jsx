import React from 'react';
import { FaSpinner } from 'react-icons/fa';

const LoadingSpinner = ({ size = 'md', message = 'Loading...', className = '' }) => {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8',
    xl: 'w-12 h-12'
  };

  return (
    <div className={`flex flex-col items-center justify-center ${className}`}>
      <div className="relative">
        <FaSpinner 
          className={`animate-spin ${sizeClasses[size]} text-primary-600 dark:text-primary-400`}
        />
        <div className="absolute inset-0 rounded-full border-2 border-secondary-200 dark:border-secondary-700 border-t-transparent border-r-transparent border-b-transparent animate-pulse"></div>
      </div>
      {message && (
        <p className="mt-2 text-sm text-secondary-600 dark:text-secondary-400 animate-pulse">
          {message}
        </p>
      )}
    </div>
  );
};

export default LoadingSpinner;
