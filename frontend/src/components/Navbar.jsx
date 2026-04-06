import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FaBars, 
  FaTimes, 
  FaRocket, 
  FaUserCircle,
  FaSignOutAlt,
  FaChevronDown
} from 'react-icons/fa';

const Navbar = ({ user, onLogout }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    // Close mobile menu when route changes
    setIsMobileMenuOpen(false);
  }, [location]);

  const navLinks = [
    { name: 'Home', href: '/' },
    { name: 'Features', href: '/features' },
    { name: 'Pricing', href: '/pricing' },
  ];

  const handleLogout = () => {
    setIsProfileMenuOpen(false);
    onLogout();
  };

  return (
    <>
      {/* Desktop Navigation */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled 
          ? 'bg-white/95 backdrop-blur-md shadow-medium border-b border-secondary-100' 
          : 'bg-transparent'
      }`}>
        <div className="container-custom">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link 
              to="/" 
              className="flex items-center space-x-2 group"
            >
              <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-accent-500 rounded-lg flex items-center justify-center text-white group-hover:scale-110 transition-transform">
                <FaRocket className="text-sm" />
              </div>
              <span className={`text-xl font-bold group-hover:text-primary-600 transition-colors ${
                isScrolled ? 'text-secondary-900' : 'text-white'
              }`}>
                TaskFlow AI
              </span>
            </Link>

            {/* Desktop Navigation Links */}
            <div className="hidden md:flex items-center space-x-8">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.href}
                  className={`nav-link ${
                    location.pathname === link.href ? 'nav-link-active' : ''
                  } ${isScrolled ? 'text-secondary-600' : 'text-white/90 hover:text-white'}`}
                >
                  {link.name}
                </Link>
              ))}
            </div>

            {/* Desktop Auth Section */}
            <div className="hidden md:flex items-center space-x-4">
              {user ? (
                <div className="relative">
                  <button
                    onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                    className="flex items-center space-x-2 px-3 py-2 rounded-lg hover:bg-secondary-100 transition-colors"
                  >
                    <FaUserCircle className={`text-xl ${
                      isScrolled ? 'text-secondary-600' : 'text-white/90'
                    }`} />
                    <span className={`text-sm font-medium ${
                      isScrolled ? 'text-secondary-700' : 'text-white/90'
                    }`}>
                      {user.name}
                    </span>
                    <FaChevronDown className={`text-xs ${
                      isScrolled ? 'text-secondary-600' : 'text-white/90'
                    }`} />
                  </button>

                  {/* Profile Dropdown */}
                  <AnimatePresence>
                    {isProfileMenuOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2 }}
                        className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-strong border border-secondary-100 py-2"
                      >
                        <Link
                          to="/dashboard"
                          className="block px-4 py-2 text-sm text-secondary-700 hover:bg-secondary-50 transition-colors"
                          onClick={() => setIsProfileMenuOpen(false)}
                        >
                          Dashboard
                        </Link>
                        <div className="border-t border-secondary-100 my-2"></div>
                        <button
                          onClick={handleLogout}
                          className="w-full text-left px-4 py-2 text-sm text-error-600 hover:bg-error-50 transition-colors flex items-center"
                        >
                          <FaSignOutAlt className="mr-2" />
                          Sign Out
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <>
                  <Link
                    to="/login"
                    className={`btn btn-ghost ${
                      isScrolled ? 'text-secondary-600' : 'text-white/90 hover:text-white'
                    }`}
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/signup"
                    className="btn btn-primary"
                  >
                    Get Started
                  </Link>
                </>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className={`md:hidden p-2 rounded-lg transition-colors ${
                isScrolled 
                  ? 'text-secondary-600 hover:bg-secondary-100' 
                  : 'text-white/90 hover:text-white'
              }`}
            >
              {isMobileMenuOpen ? <FaTimes size={20} /> : <FaBars size={20} />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Navigation */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed top-16 left-0 right-0 z-40 bg-white border-b border-secondary-200 md:hidden"
          >
            <div className="container-custom py-4">
              <div className="flex flex-col space-y-2">
                {navLinks.map((link) => (
                  <Link
                    key={link.name}
                    to={link.href}
                    className={`mobile-nav-link ${
                      location.pathname === link.href ? 'text-primary-600 bg-primary-50' : ''
                    }`}
                  >
                    {link.name}
                  </Link>
                ))}
                
                <div className="border-t border-secondary-200 pt-4 mt-4">
                  {user ? (
                    <>
                      <div className="px-3 py-2">
                        <div className="flex items-center space-x-3">
                          <FaUserCircle className="text-xl text-secondary-600" />
                          <div>
                            <p className="text-sm font-medium text-secondary-900">{user.name}</p>
                            <p className="text-xs text-secondary-500">{user.email}</p>
                          </div>
                        </div>
                      </div>
                      <Link
                        to="/dashboard"
                        className="mobile-nav-link"
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        Dashboard
                      </Link>
                      <button
                        onClick={handleLogout}
                        className="w-full text-left mobile-nav-link text-error-600 hover:bg-error-50"
                      >
                        <FaSignOutAlt className="mr-2 inline" />
                        Sign Out
                      </button>
                    </>
                  ) : (
                    <>
                      <Link
                        to="/login"
                        className="mobile-nav-link"
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        Sign In
                      </Link>
                      <Link
                        to="/signup"
                        className="btn btn-primary w-full"
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        Get Started
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
