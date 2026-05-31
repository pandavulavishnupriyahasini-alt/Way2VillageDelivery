import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import { FiUser, FiMail, FiLock, FiPhone, FiTruck, FiUpload, FiEye, FiEyeOff } from 'react-icons/fi';
import LoadingSpinner from '../components/LoadingSpinner';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'user',
    phone: '',
    vehicleDetails: '',
  });
  const [aadharFile, setAadharFile] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('File size should be less than 5MB');
        return;
      }
      setAadharFile(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    if (formData.role === 'traveller' && !aadharFile) {
      toast.error('Please upload Aadhar proof');
      return;
    }

    setLoading(true);

    try {
      // Always use FormData for consistency with backend multer middleware
      const submitData = new FormData();
      submitData.append('name', formData.name);
      submitData.append('email', formData.email);
      submitData.append('password', formData.password);
      submitData.append('role', formData.role);
      submitData.append('phone', formData.phone);
      
      if (formData.role === 'traveller') {
        submitData.append('vehicleDetails', formData.vehicleDetails);
        if (aadharFile) {
          submitData.append('aadharProof', aadharFile);
        }
      }

      await register(submitData);
      toast.success('Registration is successful');
    } catch (error) {
      const data = error.response?.data;
      let message = 'Registration failed. Please try again.';
      
      if (data?.message) {
        message = data.message;
      } else if (data?.errors && Array.isArray(data.errors)) {
        message = data.errors.map(err => err.msg || err.message).join(', ');
      }
      
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full">
        <div className="card p-8">
          {/* Header */}
          <div className="text-center mb-8">
            <Link to="/" className="inline-flex items-center justify-center space-x-2 mb-4">
              <FiTruck className="h-10 w-10 text-primary-600" />
            </Link>
            <h2 className="text-2xl font-bold text-gray-900">Create an account</h2>
            <p className="text-gray-600 mt-2">Join Way2VillageDelivery today</p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Name */}
            <div>
              <label htmlFor="name" className="label">
                Full Name
              </label>
              <div className="flex items-center border border-gray-300 rounded-lg focus-within:border-primary-500 focus-within:ring-2 focus-within:ring-primary-500 transition-all duration-200">
                <div className="px-3 text-gray-400">
                  <FiUser />
                </div>
                <input
                  id="name"
                  name="name"
                  type="text"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  className="input-field border-none rounded-none rounded-r-lg focus:ring-0"
                  placeholder="Enter your full name"
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label htmlFor="email" className="label">
                Email address
              </label>
              <div className="flex items-center border border-gray-300 rounded-lg focus-within:border-primary-500 focus-within:ring-2 focus-within:ring-primary-500 transition-all duration-200">
                <div className="px-3 text-gray-400">
                  <FiMail />
                </div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  className="input-field border-none rounded-none rounded-r-lg focus:ring-0"
                  placeholder="Enter your email"
                />
              </div>
            </div>

            {/* Phone */}
            <div>
              <label htmlFor="phone" className="label">
                Phone Number
              </label>
              <div className="flex items-center border border-gray-300 rounded-lg focus-within:border-primary-500 focus-within:ring-2 focus-within:ring-primary-500 transition-all duration-200">
                <div className="px-3 text-gray-400">
                  <FiPhone />
                </div>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  required
                  value={formData.phone}
                  onChange={handleChange}
                  className="input-field border-none rounded-none rounded-r-lg focus:ring-0"
                  placeholder="10-digit phone number"
                  pattern="[0-9]{10}"
                />
              </div>
            </div>

            {/* Role Selection */}
            <div>
              <label className="label">Register as</label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, role: 'user' })}
                  className={`p-4 rounded-lg border-2 transition-all ${
                    formData.role === 'user'
                      ? 'border-primary-600 bg-primary-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <FiUser className={`mx-auto mb-2 ${formData.role === 'user' ? 'text-primary-600' : 'text-gray-400'}`} size={24} />
                  <span className={`block text-sm font-medium ${formData.role === 'user' ? 'text-primary-600' : 'text-gray-600'}`}>
                    Customer
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, role: 'traveller' })}
                  className={`p-4 rounded-lg border-2 transition-all ${
                    formData.role === 'traveller'
                      ? 'border-primary-600 bg-primary-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <FiTruck className={`mx-auto mb-2 ${formData.role === 'traveller' ? 'text-primary-600' : 'text-gray-400'}`} size={24} />
                  <span className={`block text-sm font-medium ${formData.role === 'traveller' ? 'text-primary-600' : 'text-gray-600'}`}>
                    Traveller
                  </span>
                </button>
              </div>
            </div>

            {/* Traveller-specific fields */}
            {formData.role === 'traveller' && (
              <>
                <div>
                  <label htmlFor="vehicleDetails" className="label">
                    Vehicle Details (Optional)
                  </label>
                  <input
                    id="vehicleDetails"
                    name="vehicleDetails"
                    type="text"
                    value={formData.vehicleDetails}
                    onChange={handleChange}
                    className="input-field"
                    placeholder="e.g., Car - Honda City - MH12AB1234"
                  />
                </div>

                <div>
                  <label className="label">
                    Aadhar Proof <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type="file"
                      accept=".jpg,.jpeg,.png,.pdf"
                      onChange={handleFileChange}
                      className="hidden"
                      id="aadhar-upload"
                    />
                    <label
                      htmlFor="aadhar-upload"
                      className="flex items-center justify-center w-full p-4 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-primary-400 transition-colors"
                    >
                      <div className="text-center">
                        <FiUpload className="mx-auto mb-2 text-gray-400" size={24} />
                        <span className="text-sm text-gray-600">
                          {aadharFile ? aadharFile.name : 'Click to upload Aadhar (JPG, PNG, PDF)'}
                        </span>
                      </div>
                    </label>
                  </div>
                </div>
              </>
            )}

            {/* Password */}
            <div>
              <label htmlFor="password" className="label">
                Password
              </label>
              <div className="flex items-center border border-gray-300 rounded-lg focus-within:border-primary-500 focus-within:ring-2 focus-within:ring-primary-500 transition-all duration-200">
                <div className="px-3 text-gray-400">
                  <FiLock />
                </div>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={formData.password}
                  onChange={handleChange}
                  className="input-field border-none rounded-none flex-1 focus:ring-0"
                  placeholder="Minimum 6 characters"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="px-3 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <FiEyeOff /> : <FiEye />}
                </button>
              </div>
            </div>

            {/* Confirm Password */}
            <div>
              <label htmlFor="confirmPassword" className="label">
                Confirm Password
              </label>
              <div className="flex items-center border border-gray-300 rounded-lg focus-within:border-primary-500 focus-within:ring-2 focus-within:ring-primary-500 transition-all duration-200">
                <div className="px-3 text-gray-400">
                  <FiLock />
                </div>
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className="input-field border-none rounded-none rounded-r-lg focus:ring-0"
                  placeholder="Confirm your password"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full flex items-center justify-center"
            >
              {loading ? <LoadingSpinner size="sm" /> : 'Create Account'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Register;
