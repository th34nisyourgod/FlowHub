import React from 'react';
import { Navigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaLock } from 'react-icons/fa';

const ProtectedRoute = ({ user, children }) => {
  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-accent-50 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center"
        >
          <div className="w-20 h-20 bg-warning-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <FaLock className="text-3xl text-warning-600" />
          </div>
          
          <h1 className="text-2xl font-bold text-secondary-900 mb-4">
            Authentication Required
          </h1>
          
          <p className="text-secondary-600 mb-8 max-w-md">
            Please sign in to access this page. Only authenticated users can view the dashboard and manage their tasks.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/login"
              className="btn btn-primary"
            >
              Sign In
            </Link>
            
            <Link
              to="/"
              className="btn btn-outline"
            >
              Back to Home
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  return children;
};

export default ProtectedRoute;
