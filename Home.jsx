import React from 'react';
import { Link } from 'react-router-dom';
import { FiTruck, FiUsers, FiMapPin, FiPackage, FiShield, FiClock, FiArrowRight } from 'react-icons/fi';

const Home = () => {
  const features = [
    {
      icon: <FiUsers className="w-8 h-8" />,
      title: 'Community-Driven',
      description: 'Connect with travellers heading to your village who can carry your packages.',
    },
    {
      icon: <FiTruck className="w-8 h-8" />,
      title: 'Fast Delivery',
      description: 'Need it urgent? Choose fast delivery option with dedicated delivery boys.',
    },
    {
      icon: <FiMapPin className="w-8 h-8" />,
      title: 'Real-time Tracking',
      description: 'Track your package in real-time on the map from pickup to delivery.',
    },
    {
      icon: <FiShield className="w-8 h-8" />,
      title: 'Verified Travellers',
      description: 'All travellers are verified with Aadhar for safe and secure deliveries.',
    },
  ];

  const steps = [
    {
      number: '01',
      title: 'Place Order',
      description: 'Browse products and place your order with preferred delivery option.',
    },
    {
      number: '02',
      title: 'Get Matched',
      description: 'Our system matches your delivery with available travellers or delivery boys.',
    },
    {
      number: '03',
      title: 'Track Live',
      description: 'Track your package in real-time as it makes its way to you.',
    },
    {
      number: '04',
      title: 'Receive',
      description: 'Receive your package at your doorstep, even in the most remote villages.',
    },
  ];


  return (
    <div className="overflow-hidden">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary-600 via-primary-700 to-primary-800 text-white">
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10"></div>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-32 relative">
          <div className="animate-fadeIn">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6">
              Connecting Villages, 
              <span className="text-secondary-400"> One Delivery at a Time</span>
            </h1>
            <p className="text-lg md:text-xl text-primary-100 mb-8">
              Empowering rural communities with reliable delivery services through 
              community travellers and dedicated delivery agents.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link to="/register" className="btn-secondary inline-flex items-center justify-center">
                Get Started <FiArrowRight className="ml-2" />
              </Link>
              <Link to="/about" className="btn-outline border-white text-white hover:bg-white/10 inline-flex items-center justify-center">
                Learn More
              </Link>
            </div>
          </div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-white to-transparent"></div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="section-title">Why Choose Way2VillageDelivery?</h2>
            <p className="section-subtitle">
              We're bridging the gap between urban convenience and rural accessibility
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="card p-6 text-center group hover:-translate-y-1 transition-transform duration-300"
              >
                <div className="w-16 h-16 bg-primary-100 rounded-xl flex items-center justify-center mx-auto mb-4 text-primary-600 group-hover:bg-primary-600 group-hover:text-white transition-colors duration-300">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="section-title">How It Works</h2>
            <p className="section-subtitle">
              Simple steps to get your goods delivered to any village
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((step, index) => (
              <div key={index} className="relative">
                <div className="text-6xl font-bold text-primary-100 mb-4">
                  {step.number}
                </div>
                <h3 className="text-xl font-semibold mb-2">{step.title}</h3>
                <p className="text-gray-600">{step.description}</p>
                {index < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-8 left-full w-full">
                    <div className="border-t-2 border-dashed border-primary-200 w-1/2"></div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-primary-600 to-primary-800 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            Ready to Connect Your Village?
          </h2>
          <p className="text-xl text-primary-100 mb-8">
            Join thousands of villages already benefiting from our community-driven delivery network.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/register"
              className="btn-secondary inline-flex items-center justify-center"
            >
              Start Ordering <FiPackage className="ml-2" />
            </Link>
            <Link
              to="/register"
              className="btn-outline border-white text-white hover:bg-white/10 inline-flex items-center justify-center"
            >
              Become a Traveller <FiTruck className="ml-2" />
            </Link>
          </div>
        </div>
      </section>

      {/* Trust Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap justify-center items-center gap-8 md:gap-16">
            <div className="flex items-center space-x-2 text-gray-600">
              <FiShield className="text-primary-600" size={24} />
              <span className="font-medium">Verified Travellers</span>
            </div>
            <div className="flex items-center space-x-2 text-gray-600">
              <FiClock className="text-primary-600" size={24} />
              <span className="font-medium">24/7 Support</span>
            </div>
            <div className="flex items-center space-x-2 text-gray-600">
              <FiPackage className="text-primary-600" size={24} />
              <span className="font-medium">Secure Packaging</span>
            </div>
            <div className="flex items-center space-x-2 text-gray-600">
              <FiMapPin className="text-primary-600" size={24} />
              <span className="font-medium">GPS Tracking</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
