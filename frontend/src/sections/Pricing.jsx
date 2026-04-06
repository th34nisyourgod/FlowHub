import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  FaCheck, 
  FaTimes, 
  FaStar, 
  FaRocket, 
  FaCrown,
  FaBuilding
} from 'react-icons/fa';
import { Link } from 'react-router-dom';

const Pricing = () => {
  const [billingCycle, setBillingCycle] = useState('monthly');

  const plans = [
    {
      name: 'Starter',
      description: 'Perfect for individuals getting started with AI-powered productivity',
      price: { monthly: 0, yearly: 0 },
      icon: <FaRocket />,
      color: 'secondary',
      features: [
        { included: true, text: 'Up to 50 AI-generated tasks per month' },
        { included: true, text: 'Basic task management' },
        { included: true, text: 'Mobile app access' },
        { included: true, text: 'Email support' },
        { included: false, text: 'Advanced AI analytics' },
        { included: false, text: 'Team collaboration' },
        { included: false, text: 'Priority support' },
        { included: false, text: 'Custom AI training' }
      ],
      cta: 'Start Free',
      popular: false
    },
    {
      name: 'Professional',
      description: 'Ideal for professionals and small teams who need advanced features',
      price: { monthly: 19, yearly: 190 },
      icon: <FaStar />,
      color: 'primary',
      features: [
        { included: true, text: 'Unlimited AI-generated tasks' },
        { included: true, text: 'Advanced task management' },
        { included: true, text: 'Mobile & desktop apps' },
        { included: true, text: 'Priority email support' },
        { included: true, text: 'Advanced AI analytics' },
        { included: true, text: 'Team collaboration (up to 5 users)' },
        { included: true, text: 'Custom task templates' },
        { included: false, text: 'Custom AI training' }
      ],
      cta: 'Start Free Trial',
      popular: true
    },
    {
      name: 'Enterprise',
      description: 'Complete solution for large organizations with custom requirements',
      price: { monthly: 49, yearly: 490 },
      icon: <FaCrown />,
      color: 'accent',
      features: [
        { included: true, text: 'Unlimited everything' },
        { included: true, text: 'Advanced task management' },
        { included: true, text: 'All platform access' },
        { included: true, text: '24/7 phone & email support' },
        { included: true, text: 'Advanced AI analytics & reporting' },
        { included: true, text: 'Unlimited team collaboration' },
        { included: true, text: 'Custom workflows & integrations' },
        { included: true, text: 'Custom AI model training' }
      ],
      cta: 'Contact Sales',
      popular: false,
      enterprise: true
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
    <section className="py-20 lg:py-32 bg-white">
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
            className="inline-flex items-center px-4 py-2 bg-primary-100 rounded-full text-sm font-medium text-primary-700 mb-6"
          >
            <FaBuilding className="mr-2" />
            Simple, Transparent Pricing
          </motion.div>
          
          <h2 className="text-3xl lg:text-5xl font-bold text-secondary-900 mb-6">
            Choose Your Perfect
            <span className="text-gradient block">Productivity Plan</span>
          </h2>
          
          <p className="text-lg text-secondary-600 mb-8">
            Start free and scale as you grow. No hidden fees, no surprises.
          </p>

          {/* Billing Toggle */}
          <div className="inline-flex items-center bg-secondary-100 rounded-lg p-1">
            <button
              onClick={() => setBillingCycle('monthly')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                billingCycle === 'monthly'
                  ? 'bg-white text-secondary-900 shadow-soft'
                  : 'text-secondary-600 hover:text-secondary-900'
              }`}
            >
              Monthly Billing
            </button>
            <button
              onClick={() => setBillingCycle('yearly')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                billingCycle === 'yearly'
                  ? 'bg-white text-secondary-900 shadow-soft'
                  : 'text-secondary-600 hover:text-secondary-900'
              }`}
            >
              Yearly Billing
              <span className="ml-2 text-xs bg-success-100 text-success-700 px-2 py-0.5 rounded-full">
                Save 20%
              </span>
            </button>
          </div>
        </motion.div>

        {/* Pricing Cards */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid lg:grid-cols-3 gap-8 max-w-6xl mx-auto"
        >
          {plans.map((plan, index) => (
            <motion.div
              key={index}
              variants={itemVariants}
              whileHover={{ y: -5 }}
              className={`${plan.popular ? 'pricing-card-popular' : 'pricing-card'} ${
                plan.enterprise ? 'lg:scale-105' : ''
              }`}
            >
              {/* Popular Badge */}
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                  <div className="bg-primary-600 text-white px-4 py-1 rounded-full text-sm font-medium flex items-center">
                    <FaStar className="mr-1 text-xs" />
                    Most Popular
                  </div>
                </div>
              )}

              {/* Plan Header */}
              <div className="text-center mb-8">
                <div className={`inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-${plan.color}-100 text-${plan.color}-600 mb-4 text-2xl`}>
                  {plan.icon}
                </div>
                
                <h3 className="text-2xl font-bold text-secondary-900 mb-2">
                  {plan.name}
                </h3>
                
                <p className="text-secondary-600 text-sm mb-6">
                  {plan.description}
                </p>

                {/* Price */}
                <div className="mb-6">
                  {plan.price[billingCycle] === 0 ? (
                    <div className="text-4xl font-bold text-secondary-900">Free</div>
                  ) : (
                    <div>
                      <span className="text-4xl font-bold text-secondary-900">
                        ${plan.price[billingCycle]}
                      </span>
                      <span className="text-secondary-600 ml-2">
                        /{billingCycle === 'monthly' ? 'mo' : 'yr'}
                      </span>
                    </div>
                  )}
                  {billingCycle === 'yearly' && plan.price.yearly > 0 && (
                    <div className="text-sm text-success-600 mt-1">
                      Save ${plan.price.monthly * 12 - plan.price.yearly} per year
                    </div>
                  )}
                </div>
              </div>

              {/* Features */}
              <div className="space-y-4 mb-8">
                {plan.features.map((feature, featureIndex) => (
                  <div key={featureIndex} className="flex items-start">
                    <div className={`flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center ${
                      feature.included ? 'bg-success-100 text-success-600' : 'bg-secondary-100 text-secondary-400'
                    }`}>
                      {feature.included ? (
                        <FaCheck className="text-xs" />
                      ) : (
                        <FaTimes className="text-xs" />
                      )}
                    </div>
                    <span className={`ml-3 text-sm ${
                      feature.included ? 'text-secondary-700' : 'text-secondary-400'
                    }`}>
                      {feature.text}
                    </span>
                  </div>
                ))}
              </div>

              {/* CTA Button */}
              {plan.enterprise ? (
                <Link
                  to="/contact-sales"
                  className="w-full btn btn-outline text-center"
                >
                  {plan.cta}
                </Link>
              ) : (
                <Link
                  to={plan.price[billingCycle] === 0 ? '/signup' : '/signup?plan=' + plan.name.toLowerCase()}
                  className={`w-full ${
                    plan.popular ? 'btn btn-primary' : 'btn btn-outline'
                  } text-center`}
                >
                  {plan.cta}
                </Link>
              )}
            </motion.div>
          ))}
        </motion.div>

        {/* Additional Info */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.4 }}
          className="mt-16 text-center"
        >
          <div className="bg-secondary-50 rounded-2xl p-8 max-w-4xl mx-auto">
            <h3 className="text-xl font-semibold text-secondary-900 mb-4">
              Not sure which plan is right for you?
            </h3>
            <p className="text-secondary-600 mb-6">
              Our team is here to help you choose the perfect plan for your needs.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/demo"
                className="btn btn-outline"
              >
                Schedule a Demo
              </Link>
              <Link
                to="/contact"
                className="btn btn-primary"
              >
                Talk to Sales
              </Link>
            </div>
          </div>
        </motion.div>

        {/* Trust Badges */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.6 }}
          className="mt-16"
        >
          <div className="flex flex-wrap justify-center items-center gap-8 text-secondary-400">
            <div className="flex items-center text-sm">
              <FaCheck className="text-success-500 mr-2" />
              14-day free trial
            </div>
            <div className="flex items-center text-sm">
              <FaCheck className="text-success-500 mr-2" />
              No credit card required
            </div>
            <div className="flex items-center text-sm">
              <FaCheck className="text-success-500 mr-2" />
              Cancel anytime
            </div>
            <div className="flex items-center text-sm">
              <FaCheck className="text-success-500 mr-2" />
              30-day money-back guarantee
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default Pricing;
