import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Toaster } from 'react-hot-toast';

/**
 * FlowHub Main Application Component
 * AI-Powered Productivity Hub
 * © 2026 TH3AN. All rights reserved.
 */

// Import sections
import Hero from './sections/Hero';
import Features from './sections/Features';
import Pricing from './sections/Pricing';
import CTA from './sections/CTA';
import Footer from './sections/Footer';

// Import components
import Navbar from './components/Navbar';
import Dashboard from './components/Dashboard';
import Login from './components/Login';
import Signup from './components/Signup';
import ProtectedRoute from './components/ProtectedRoute';
import DarkModeToggle from './components/DarkModeToggle';

// Import services
import authService from './services/authService';
import socketService from './services/socketService';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for existing user session on app load
    const initializeAuth = async () => {
      try {
        const token = localStorage.getItem('token');
        if (token) {
          const userData = await authService.getCurrentUser();
          setUser(userData);
          // Initialize socket connection if user is authenticated
          socketService.connect(token);
        }
      } catch (error) {
        console.error('Auth initialization error:', error);
        localStorage.removeItem('token');
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();

    // Cleanup socket on unmount
    return () => {
      socketService.disconnect();
    };
  }, []);

  const handleLogin = (userData, token) => {
    setUser(userData);
    localStorage.setItem('token', token);
    socketService.connect(token);
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('token');
    socketService.disconnect();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-secondary-600">Loading TaskFlow AI...</p>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <div className="min-h-screen bg-white">
        <AnimatePresence mode="wait">
          <Routes>
            {/* Landing Page Routes */}
            <Route
              path="/"
              element={
                <>
                  <Navbar user={user} onLogout={handleLogout} />
                  <main>
                    <Hero />
                    <Features />
                    <Pricing />
                    <CTA />
                  </main>
                  <Footer />
                </>
              }
            />

            {/* Auth Routes */}
            <Route
              path="/login"
              element={
                user ? <Navigate to="/dashboard" replace /> : <Login onLogin={handleLogin} />
              }
            />

            <Route
              path="/signup"
              element={
                user ? <Navigate to="/dashboard" replace /> : <Signup onLogin={handleLogin} />
              }
            />

            {/* Protected Dashboard Route */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute user={user}>
                  <Dashboard user={user} onLogout={handleLogout} />
                </ProtectedRoute>
              }
            />

            {/* Additional Routes (can be expanded) */}
            <Route
              path="/features"
              element={
                <>
                  <Navbar user={user} onLogout={handleLogout} />
                  <main className="pt-20">
                    <Features />
                  </main>
                  <Footer />
                </>
              }
            />

            <Route
              path="/pricing"
              element={
                <>
                  <Navbar user={user} onLogout={handleLogout} />
                  <main className="pt-20">
                    <Pricing />
                  </main>
                  <Footer />
                </>
              }
            />

            {/* Catch all route - redirect to home */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AnimatePresence>

        {/* Global Toast Notifications */}
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#363636',
              color: '#fff',
            },
            success: {
              duration: 3000,
              iconTheme: {
                primary: '#22c55e',
                secondary: '#fff',
              },
            },
            error: {
              duration: 5000,
              iconTheme: {
                primary: '#ef4444',
                secondary: '#fff',
              },
            },
          }}
        />
        <DarkModeToggle />
      </div>
    </Router>
  );
}

export default App;
