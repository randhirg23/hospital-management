import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);

  const isHome = location.pathname === '/';

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navClasses = `fixed w-full z-50 transition-all duration-300 ${
    isHome && !scrolled 
      ? 'bg-transparent py-5' 
      : 'bg-white/80 backdrop-blur-xl shadow-sm py-3 border-b border-white/40'
  }`;

  const textClasses = isHome && !scrolled ? 'text-white' : 'text-slate-700';
  const logoClasses = isHome && !scrolled ? 'text-white' : 'premium-gradient-text';

  return (
    <nav className={navClasses}>
      <div className="container mx-auto px-6">
        <div className="flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <Link to="/" className={`text-2xl font-extrabold tracking-tight ${logoClasses} transition-colors duration-300`}>
              MediCore+
            </Link>
          </div>

          <div className="flex items-center space-x-6">
            {user ? (
              <>
                <span className={`font-medium ${textClasses} transition-colors duration-300`}>
                  Welcome, {user.name} <span className="opacity-70 text-sm">({user.role})</span>
                </span>
                <Link
                  to="/dashboard"
                  className={`font-semibold hover:opacity-80 transition-opacity ${textClasses}`}
                >
                  Dashboard
                </Link>
                <button
                  onClick={handleLogout}
                  className="bg-rose-500 hover:bg-rose-600 text-white px-5 py-2 rounded-xl text-sm font-semibold transition-all duration-300 shadow-lg shadow-rose-500/30 hover:shadow-rose-500/50 hover:-translate-y-0.5"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className={`font-semibold hover:opacity-80 transition-opacity ${textClasses}`}
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className={
                    isHome && !scrolled
                      ? "bg-white text-blue-600 px-6 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 hover:bg-blue-50 shadow-lg hover:-translate-y-0.5"
                      : "btn-gradient px-6 py-2.5 rounded-xl text-sm font-bold"
                  }
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
