import React from 'react';
import { motion } from 'framer-motion';
import { 
  FaBrain, 
  FaRocket, 
  FaChartLine, 
  FaUsers, 
  FaShieldAlt, 
  FaMobileAlt,
  FaClock,
  FaSync
} from 'react-icons/fa';

const Features = () => {
  const features = [
    {
      icon: <FaBrain />,
      title: 'AI-Powered Task Generation',
      description: 'Let GPT-4 analyze your goals and generate intelligent, actionable tasks tailored to your needs.',
      color: 'primary'
    },
    {
      icon: <FaRocket />,
      title: 'Smart Prioritization',
      description: 'AI automatically prioritizes tasks based on deadlines, importance, and your work patterns.',
      color: 'accent'
    },
    {
      icon: <FaChartLine />,
      title: 'Productivity Analytics',
      description: 'Track your progress with detailed insights and AI-powered recommendations for improvement.',
      color: 'success'
    },
    {
      icon: <FaUsers />,
      title: 'Team Collaboration',
      description: 'Share tasks, assign responsibilities, and collaborate seamlessly with real-time updates.',
      color: 'primary'
    },
    {
      icon: <FaShieldAlt />,
      title: 'Enterprise Security',
      description: 'Bank-level encryption and compliance with GDPR, SOC 2, and industry standards.',
      color: 'warning'
    },
    {
      icon: <FaMobileAlt />,
      title: 'Mobile First Design',
      description: 'Access your tasks anywhere with our responsive web app and native mobile applications.',
      color: 'accent'
    }
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <section className="py-20 lg:py-32 bg-secondary-50">
      <div className="container-custom">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-3xl mx-auto mb-16"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="inline-flex items-center px-4 py-2 bg-white rounded-full shadow-soft border border-secondary-200 text-sm font-medium text-secondary-700 mb-6"
          >
            <FaRocket className="mr-2 text-primary-600" />
            Powerful Features
          </motion.div>
          
          <h2 className="text-3xl lg:text-5xl font-bold text-secondary-900 mb-6">
            Everything You Need to
            <span className="text-gradient block">Supercharge Productivity</span>
          </h2>
          
          <p className="text-lg text-secondary-600">
            Experience the future of task management with cutting-edge AI technology 
            designed to help you achieve more in less time.
          </p>
        </motion.div>

        {/* Features Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid md:grid-cols-2 lg:grid-cols-3 gap-8"
        >
          {features.map((feature, index) => (
            <motion.div
              key={index}
              variants={itemVariants}
              whileHover={{ y: -5 }}
              className="card-hover group"
            >
              <div className={`feature-icon bg-${feature.color}-100 text-${feature.color}-600 mb-4 group-hover:scale-110 transition-transform duration-300`}>
                {feature.icon}
              </div>
              
              <h3 className="text-xl font-semibold text-secondary-900 mb-3 group-hover:text-primary-600 transition-colors">
                {feature.title}
              </h3>
              
              <p className="text-secondary-600 leading-relaxed">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </motion.div>

        {/* Advanced Features */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.4, duration: 0.6 }}
          className="mt-20"
        >
          <div className="bg-gradient-to-r from-primary-600 to-accent-600 rounded-2xl p-8 lg:p-12 text-white relative overflow-hidden">
            {/* Background Pattern */}
            <div className="absolute inset-0 opacity-10">
              <div className="absolute inset-0" style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
              }} />
            </div>

            <div className="relative z-10 grid lg:grid-cols-2 gap-12 items-center">
              <div>
                <h3 className="text-2xl lg:text-3xl font-bold mb-6">
                  Advanced AI Capabilities
                </h3>
                
                <div className="space-y-4">
                  {[
                    {
                      icon: <FaBrain />,
                      title: 'Natural Language Processing',
                      description: 'Understand complex instructions and generate contextually relevant tasks'
                    },
                    {
                      icon: <FaClock />,
                      title: 'Time-Based Optimization',
                      description: 'AI learns your productivity patterns and suggests optimal task timing'
                    },
                    {
                      icon: <FaSync />,
                      title: 'Continuous Learning',
                      description: 'System improves recommendations based on your feedback and completion patterns'
                    }
                  ].map((item, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: 0.6 + index * 0.1 }}
                      className="flex items-start space-x-3"
                    >
                      <div className="flex-shrink-0 w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center backdrop-blur-sm">
                        {item.icon}
                      </div>
                      <div>
                        <h4 className="font-semibold mb-1">{item.title}</h4>
                        <p className="text-white/80 text-sm">{item.description}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Interactive Demo */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.8 }}
                className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20"
              >
                <h4 className="text-xl font-semibold mb-4">See AI in Action</h4>
                <div className="bg-white/5 rounded-lg p-4 space-y-3">
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                    <span className="text-sm">AI analyzing your goals...</span>
                  </div>
                  <div className="space-y-2">
                    <div className="h-2 bg-white/20 rounded-full w-3/4 animate-pulse"></div>
                    <div className="h-2 bg-white/20 rounded-full w-full animate-pulse"></div>
                    <div className="h-2 bg-white/20 rounded-full w-2/3 animate-pulse"></div>
                  </div>
                  <div className="text-center pt-2">
                    <span className="text-xs text-white/60">Generating personalized tasks...</span>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default Features;
