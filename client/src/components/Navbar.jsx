import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { RoleBadge } from './Badges';

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();
  const { info } = useToast();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isActive = (path) => location.pathname === path;
  const isOfficerRoute = location.pathname.startsWith('/officer');

  const handleLogout = () => {
    logout();
    info('You have logged out successfully.');
    navigate('/login');
    setMobileMenuOpen(false);
  };

  const closeMobile = () => setMobileMenuOpen(false);

  return (
    <header className="bg-white/95 backdrop-blur-md border-b border-slate-200/80 sticky top-0 z-40 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center space-x-3">
            {/* Mobile menu button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="lg:hidden inline-flex items-center justify-center p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition"
              aria-label="Toggle navigation menu"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                {mobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>

            {/* Brand Logo */}
            <Link to="/" onClick={closeMobile} className="flex items-center space-x-2.5 group">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white text-base shadow-sm group-hover:scale-105 transition-transform">
                🏛️
              </div>
              <div>
                <span className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                  Citizen<span className="text-indigo-600">Portal</span>
                </span>
                <span className="hidden sm:block text-[10px] uppercase tracking-wider text-slate-400 font-semibold leading-none">
                  Balochistan Governance
                </span>
              </div>
            </Link>

            {/* Desktop Navigation Links */}
            <nav className="hidden lg:flex items-center space-x-1 ml-6">
              <Link
                to="/"
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  isActive('/')
                    ? 'bg-indigo-50 text-indigo-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/60'
                }`}
              >
                Home
              </Link>
              <Link
                to="/complaints"
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  isActive('/complaints')
                    ? 'bg-indigo-50 text-indigo-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/60'
                }`}
              >
                All Complaints
              </Link>
              <Link
                to="/complaints/new"
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  isActive('/complaints/new')
                    ? 'bg-indigo-50 text-indigo-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/60'
                }`}
              >
                File Complaint
              </Link>
              <Link
                to="/complaints/mine"
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  isActive('/complaints/mine')
                    ? 'bg-indigo-50 text-indigo-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/60'
                }`}
              >
                My Complaints
              </Link>
              <Link
                to="/dashboard"
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  isActive('/dashboard')
                    ? 'bg-indigo-50 text-indigo-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/60'
                }`}
              >
                Citizen Dashboard
              </Link>
              <Link
                to="/officer/dashboard"
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  isOfficerRoute
                    ? 'bg-purple-50 text-purple-700 border border-purple-200/80 shadow-xs'
                    : 'text-purple-700 hover:text-purple-900 hover:bg-purple-50/50'
                }`}
              >
                🛡️ Officer Portal
              </Link>
            </nav>
          </div>

          {/* User / Authentication Actions */}
          <div className="flex items-center space-x-3">
            {isAuthenticated && user ? (
              <div className="flex items-center space-x-3">
                <div className="text-right hidden sm:block">
                  <div className="text-xs font-bold text-slate-800 truncate max-w-[130px]">
                    {user.name}
                  </div>
                  <RoleBadge role={user.role} />
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-red-600 bg-white hover:bg-red-50 border border-slate-200 hover:border-red-200 rounded-xl transition shadow-xs"
                >
                  Log out
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Link
                  to="/login"
                  className="px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition"
                >
                  Log in
                </Link>
                <Link
                  to="/signup"
                  className="px-3.5 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-sm transition hover:shadow"
                >
                  Sign up
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Responsive Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200/80 bg-white/95 backdrop-blur-md px-4 pt-3 pb-5 space-y-1 shadow-lg">
          <Link
            to="/"
            onClick={closeMobile}
            className={`block px-3.5 py-2.5 rounded-xl text-xs font-semibold ${
              isActive('/') ? 'bg-indigo-50 text-indigo-700' : 'text-slate-700 hover:bg-slate-50'
            }`}
          >
            🏠 Home
          </Link>
          <Link
            to="/complaints"
            onClick={closeMobile}
            className={`block px-3.5 py-2.5 rounded-xl text-xs font-semibold ${
              isActive('/complaints') ? 'bg-indigo-50 text-indigo-700' : 'text-slate-700 hover:bg-slate-50'
            }`}
          >
            📋 All Complaints
          </Link>
          <Link
            to="/complaints/new"
            onClick={closeMobile}
            className={`block px-3.5 py-2.5 rounded-xl text-xs font-semibold ${
              isActive('/complaints/new') ? 'bg-indigo-50 text-indigo-700' : 'text-slate-700 hover:bg-slate-50'
            }`}
          >
            ✍️ File Complaint
          </Link>
          <Link
            to="/complaints/mine"
            onClick={closeMobile}
            className={`block px-3.5 py-2.5 rounded-xl text-xs font-semibold ${
              isActive('/complaints/mine') ? 'bg-indigo-50 text-indigo-700' : 'text-slate-700 hover:bg-slate-50'
            }`}
          >
            📁 My Complaints
          </Link>
          <Link
            to="/dashboard"
            onClick={closeMobile}
            className={`block px-3.5 py-2.5 rounded-xl text-xs font-semibold ${
              isActive('/dashboard') ? 'bg-indigo-50 text-indigo-700' : 'text-slate-700 hover:bg-slate-50'
            }`}
          >
            📊 Citizen Dashboard
          </Link>
          <Link
            to="/officer/dashboard"
            onClick={closeMobile}
            className={`block px-3.5 py-2.5 rounded-xl text-xs font-semibold ${
              isOfficerRoute
                ? 'bg-purple-50 text-purple-700 border border-purple-200'
                : 'text-purple-700 hover:bg-purple-50'
            }`}
          >
            🛡️ Municipal Officer Portal
          </Link>
        </div>
      )}
    </header>
  );
}
