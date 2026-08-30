import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function OfficerSidebar({ children, activeTab = 'dashboard' }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { info } = useToast();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    info('Logged out from Officer Portal.');
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col md:flex-row">
      {/* Mobile Top Bar */}
      <div className="md:hidden bg-white border-b border-slate-200/80 px-4 py-3 flex items-center justify-between sticky top-0 z-30 shadow-xs">
        <div className="flex items-center space-x-2">
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="p-2 rounded-xl text-slate-600 hover:bg-slate-100 focus:outline-none"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              {mobileOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
          <div className="flex items-center space-x-2">
            <span className="text-lg">🏛️</span>
            <span className="font-bold text-slate-900 text-sm">Officer Admin</span>
          </div>
        </div>

        <div className="text-xs font-semibold text-purple-700 bg-purple-50 px-2.5 py-1 rounded-full border border-purple-200">
          Officer Portal
        </div>
      </div>

      {/* Sidebar Navigation */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-slate-200/80 flex flex-col justify-between transition-transform duration-300 md:static md:translate-x-0 ${
          mobileOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
        }`}
      >
        <div>
          {/* Brand Header */}
          <div className="p-6 border-b border-slate-100 flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center text-white text-lg shadow-sm">
              🛡️
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">Officer Console</h2>
              <p className="text-[11px] text-purple-600 font-semibold tracking-wide">
                Balochistan Municipalities
              </p>
            </div>
          </div>

          {/* Navigation Section */}
          <nav className="p-4 space-y-1.5 text-xs font-semibold">
            <div className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Operations & Grievances
            </div>

            <Link
              to="/officer/dashboard"
              onClick={() => setMobileOpen(false)}
              className={`flex items-center space-x-2.5 px-3.5 py-2.5 rounded-xl transition ${
                isActive('/officer/dashboard')
                  ? 'bg-purple-50 text-purple-700 font-bold border border-purple-200/70 shadow-xs'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <span className="text-base">📊</span>
              <span>Officer Dashboard</span>
            </Link>

            <Link
              to="/complaints"
              onClick={() => setMobileOpen(false)}
              className="flex items-center space-x-2.5 px-3.5 py-2.5 rounded-xl text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition"
            >
              <span className="text-base">📋</span>
              <span>Community Complaints</span>
            </Link>

            <div className="pt-4 px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Citizen Portal
            </div>

            <Link
              to="/dashboard"
              onClick={() => setMobileOpen(false)}
              className="flex items-center space-x-2.5 px-3.5 py-2.5 rounded-xl text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition"
            >
              <span className="text-base">👤</span>
              <span>Citizen Dashboard View</span>
            </Link>

            <Link
              to="/"
              onClick={() => setMobileOpen(false)}
              className="flex items-center space-x-2.5 px-3.5 py-2.5 rounded-xl text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition"
            >
              <span className="text-base">🏠</span>
              <span>Public Home</span>
            </Link>
          </nav>
        </div>

        {/* Officer Profile & Sign Out at Bottom */}
        <div className="p-4 border-t border-slate-100 bg-slate-50/50">
          <div className="p-3 bg-white rounded-xl border border-slate-200/80 shadow-xs flex items-center justify-between">
            <div className="flex items-center space-x-2.5 truncate">
              <div className="w-8 h-8 rounded-lg bg-purple-100 text-purple-700 flex items-center justify-center font-bold text-xs flex-shrink-0">
                {user?.name ? user.name.charAt(0).toUpperCase() : 'O'}
              </div>
              <div className="truncate">
                <div className="text-xs font-bold text-slate-800 truncate">
                  {user?.name || 'Officer'}
                </div>
                <div className="text-[10px] text-purple-700 font-semibold uppercase">
                  Verified Officer
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition"
              title="Sign Out"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                />
              </svg>
            </button>
          </div>
        </div>
      </aside>

      {/* Backdrop for mobile drawer */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-30 bg-slate-900/30 backdrop-blur-xs md:hidden"
        ></div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 overflow-x-hidden min-h-[calc(100vh-4rem)] md:min-h-screen">
        {children}
      </main>
    </div>
  );
}
