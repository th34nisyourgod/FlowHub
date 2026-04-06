import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FaRocket, FaBrain, FaCheckCircle, FaArrowRight } from 'react-icons/fa';
import { Link } from 'react-router-dom';

const Hero = () => {
  const [email, setEmail] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    // Handle email submission
    console.log('Email submitted:', email);
    setEmail('');
  };

  return (
    <section className="hero-gradient section-padding">
      <div className="container-custom">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center lg:text-left"
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="inline-flex items-center px-4 py-2 bg-primary-100 text-primary-700 rounded-full text-sm font-medium mb-6"
            >
              <FaRocket className="mr-2" />
              Powered by Advanced AI Technology
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-4xl lg:text-6xl font-bold text-secondary-900 mb-6 leading-tight"
            >
              Transform Your
              <span className="text-gradient block">Productivity</span>
              with AI-Powered Tasks
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="text-lg text-secondary-600 mb-8 max-w-lg mx-auto lg:mx-0"
            >
              Let artificial intelligence intelligently generate, organize, and optimize your tasks. 
              Focus on what matters while AI handles the planning.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start mb-8"
            >
              <Link
                to="/signup"
                className="btn btn-primary text-lg px-8 py-4 group"
              >
                Start Free Trial
                <FaArrowRight className="ml-2 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                to="/demo"
                className="btn btn-outline text-lg px-8 py-4"
              >
                Watch Demo
              </Link>
            </motion.div>

            {/* Trust Indicators */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="flex items-center justify-center lg:justify-start gap-8"
            >
              <div className="flex items-center">
                <FaCheckCircle className="text-success-500 mr-2" />
                <span className="text-sm text-secondary-600">No credit card required</span>
              </div>
              <div className="flex items-center">
                <FaCheckCircle className="text-success-500 mr-2" />
                <span className="text-sm text-secondary-600">14-day free trial</span>
              </div>
            </motion.div>
          </motion.div>

          {/* Right Content - Interactive Demo */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="relative"
          >
            {/* Main Card */}
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              className="card-hover bg-white rounded-2xl p-8 shadow-strong border border-secondary-100"
            >
              <div className="flex items-center mb-6">
                <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-accent-500 rounded-xl flex items-center justify-center text-white">
                  <FaBrain className="text-xl" />
                </div>
                <div className="ml-4">
                  <h3 className="text-lg font-semibold text-secondary-900">AI Task Generator</h3>
                  <p className="text-sm text-secondary-500">Powered by GPT-4</p>
                </div>
              </div>

              {/* Demo Input */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-secondary-700 mb-2">
                  What do you want to accomplish?
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g., Launch a new product, Learn a new skill..."
                    className="input pr-12"
                  />
                  <button
                    onClick={handleSubmit}
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-primary-600 text-white rounded-lg flex items-center justify-center hover:bg-primary-700 transition-colors"
                  >
                    <FaArrowRight className="text-xs" />
                  </button>
                </div>
              </div>

              {/* Generated Tasks Preview */}
              <div className="space-y-3">
                <div className="p-3 bg-primary-50 rounded-lg border border-primary-200">
                  <div className="flex items-start">
                    <div className="w-5 h-5 bg-primary-600 rounded-full flex items-center justify-center text-white text-xs mt-0.5">
                      1
                    </div>
                    <div className="ml-3">
                      <p className="text-sm font-medium text-secondary-900">Market Research</p>
                      <p className="text-xs text-secondary-600">Analyze competitors and target audience</p>
                    </div>
                  </div>
                </div>
                <div className="p-3 bg-accent-50 rounded-lg border border-accent-200">
                  <div className="flex items-start">
                    <div className="w-5 h-5 bg-accent-600 rounded-full flex items-center justify-center text-white text-xs mt-0.5">
                      2
                    </div>
                    <div className="ml-3">
                      <p className="text-sm font-medium text-secondary-900">Product Development</p>
                      <p className="text-xs text-secondary-600">Create MVP and gather user feedback</p>
                    </div>
                  </div>
                </div>
                <div className="p-3 bg-success-50 rounded-lg border border-success-200">
                  <div className="flex items-start">
                    <div className="w-5 h-5 bg-success-600 rounded-full flex items-center justify-center text-white text-xs mt-0.5">
                      3
                    </div>
                    <div className="ml-3">
                      <p className="text-sm font-medium text-secondary-900">Launch Strategy</p>
                      <p className="text-xs text-secondary-600">Plan marketing campaign and distribution</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between">
                <span className="text-xs text-secondary-500">3 tasks generated</span>
                <button className="text-xs text-primary-600 hover:text-primary-700 font-medium">
                  Save all tasks →
                </button>
              </div>
            </motion.div>

            {/* Floating Elements */}
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
              className="absolute -top-4 -right-4 w-20 h-20 bg-gradient-to-br from-primary-400 to-accent-400 rounded-full opacity-20 blur-xl"
            />
            <motion.div
              animate={{ y: [0, 20, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -bottom-6 -left-6 w-16 h-16 bg-gradient-to-br from-accent-400 to-primary-400 rounded-full opacity-20 blur-xl"
            />
          </motion.div>
        </div>

        {/* Stats Section */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.6 }}
          className="mt-20 grid grid-cols-2 lg:grid-cols-4 gap-8"
        >
          {[
            { number: '10K+', label: 'Active Users' },
            { number: '50K+', label: 'Tasks Generated' },
            { number: '95%', label: 'Satisfaction Rate' },
            { number: '24/7', label: 'AI Assistant' },
          ].map((stat, index) => (
            <motion.div
              key={index}
              whileHover={{ scale: 1.05 }}
              className="text-center"
            >
              <div className="text-3xl lg:text-4xl font-bold text-gradient mb-2">
                {stat.number}
              </div>
              <div className="text-sm text-secondary-600">
                {stat.label}
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default Hero;
