import React from 'react';
import { FiTarget, FiEye, FiHeart, FiUsers, FiTruck, FiGlobe } from 'react-icons/fi';

const About = () => {
  const values = [
    {
      icon: <FiHeart className="w-6 h-6" />,
      title: 'Community First',
      description: 'We believe in the power of community to solve logistics challenges.',
    },
    {
      icon: <FiUsers className="w-6 h-6" />,
      title: 'Inclusive Growth',
      description: 'Creating opportunities for rural areas and travellers alike.',
    },
    {
      icon: <FiGlobe className="w-6 h-6" />,
      title: 'Sustainability',
      description: 'Utilizing existing travel routes to reduce carbon footprint.',
    },
  ];

  const team = [
    {
      name: 'Rajesh Kumar',
      role: 'Founder & CEO',
      image: '[ui-avatars.com](https://ui-avatars.com/api/?name=Rajesh+Kumar&background=22c55e&color=fff&size=200)',
    },
    {
      name: 'Priya Sharma',
      role: 'Head of Operations',
      image: '[ui-avatars.com](https://ui-avatars.com/api/?name=Priya+Sharma&background=22c55e&color=fff&size=200)',
    },
    {
      name: 'Amit Patel',
      role: 'Tech Lead',
      image: '[ui-avatars.com](https://ui-avatars.com/api/?name=Amit+Patel&background=22c55e&color=fff&size=200)',
    },
    {
      name: 'Sneha Reddy',
      role: 'Community Manager',
      image: '[ui-avatars.com](https://ui-avatars.com/api/?name=Sneha+Reddy&background=22c55e&color=fff&size=200)',
    },
  ];

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary-600 to-primary-800 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-6">About Way2VillageDelivery</h1>
          <p className="text-xl text-primary-100 max-w-3xl mx-auto">
            Revolutionizing rural delivery through community collaboration and technology
          </p>
        </div>
      </section>

      {/* Vision & Mission */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12">
            <div className="card p-8">
              <div className="w-16 h-16 bg-primary-100 rounded-xl flex items-center justify-center mb-6">
                <FiEye className="w-8 h-8 text-primary-600" />
              </div>
              <h2 className="text-2xl font-bold mb-4">Our Vision</h2>
              <p className="text-gray-600 leading-relaxed">
                To create a world where distance is no longer a barrier to accessing essential goods. 
                We envision a connected India where every village, no matter how remote, has reliable 
                access to the products and services that urban areas take for granted.
              </p>
            </div>
            <div className="card p-8">
              <div className="w-16 h-16 bg-secondary-100 rounded-xl flex items-center justify-center mb-6">
                <FiTarget className="w-8 h-8 text-secondary-600" />
              </div>
              <h2 className="text-2xl font-bold mb-4">Our Mission</h2>
              <p className="text-gray-600 leading-relaxed">
                To leverage community travel patterns and modern technology to build a sustainable, 
                efficient delivery network that serves rural India. We aim to empower local travellers 
                while providing affordable, reliable delivery solutions to underserved communities.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Story Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="section-title text-center mb-12">Our Story</h2>
          <div className="prose prose-lg mx-auto text-gray-600">
            <p className="mb-6">
              Way2VillageDelivery was born from a simple observation: every day, thousands of people 
              travel between cities and villages, often with empty space in their vehicles. Meanwhile, 
              villagers struggle to access essential goods that are readily available in urban areas.
            </p>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="section-title text-center mb-12">Our Values</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {values.map((value, index) => (
              <div key={index} className="text-center">
                <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4 text-primary-600">
                  {value.icon}
                </div>
                <h3 className="text-xl font-semibold mb-2">{value.title}</h3>
                <p className="text-gray-600">{value.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;
