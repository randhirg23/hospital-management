import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const PatientLogin = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const result = await login(formData.email, formData.password);

    if (result.success) {
      navigate('/dashboard');
    } else {
      setError(result.message);
    }

    setLoading(false);
  };

  return (
    <div 
      className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-cover bg-center"
      style={{ backgroundImage: "linear-gradient(rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.6)), url('https://images.unsplash.com/photo-1505751172876-fa1923c5c528?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80')" }}
    >
      <div className="max-w-md w-full space-y-8 glass-panel p-10 rounded-2xl animate-slide-up">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900 tracking-tight">
            Patient Sign In
          </h2>
          <p className="mt-2 text-center text-sm text-gray-700">
            Access your patient dashboard{' '}
            <Link to="/doctor-login" className="font-bold text-indigo-600 hover:text-indigo-800 transition">
              or sign in as doctor
            </Link>
          </p>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="rounded-md shadow-sm -space-y-px">
            <div>
              <label htmlFor="email" className="sr-only">
                Email address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                className="appearance-none rounded-none relative block w-full px-4 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-t-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm bg-white/80 backdrop-blur"
                placeholder="Patient email address"
                value={formData.email}
                onChange={handleChange}
              />
            </div>
            <div>
              <label htmlFor="password" className="sr-only">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                className="appearance-none rounded-none relative block w-full px-4 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-b-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm bg-white/80 backdrop-blur mt-1"
                placeholder="Password"
                value={formData.password}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="flex items-center justify-end text-sm mt-2">
            <Link to="/forgot-password" className="font-bold text-indigo-600 hover:text-indigo-800 transition">
              Forgot your password?
            </Link>
          </div>

          {error && (
            <div className="rounded-md bg-red-100 p-4 border border-red-300">
              <div className="text-sm text-red-800 font-bold">{error}</div>
            </div>
          )}

          <div>
            <button
              type="submit"
              disabled={loading}
              className="btn-gradient w-full flex justify-center py-3 px-4 rounded-xl text-sm font-bold uppercase tracking-wider"
            >
              {loading ? 'Signing in...' : 'Sign in as Patient'}
            </button>
          </div>

          <div className="text-center bg-white/40 p-3 rounded-lg border border-white/50">
            <p className="text-sm text-gray-800 font-medium">
              Don't have an account?{' '}
              <Link to="/register-patient" className="font-bold text-indigo-700 hover:text-indigo-900">
                Register as Patient
              </Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PatientLogin;
