import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-white border-t border-slate-200/80 py-8 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center space-x-2">
            <span className="text-base">🏛️</span>
            <span className="font-semibold text-slate-800">CitizenPortal</span>
            <span>— Balochistan Civic Governance Initiative</span>
          </div>
          <div className="flex items-center space-x-6">
            <Link to="/" className="hover:text-indigo-600 transition">Home</Link>
            <Link to="/complaints" className="hover:text-indigo-600 transition">Community Grievances</Link>
            <Link to="/complaints/new" className="hover:text-indigo-600 transition">Report Issue</Link>
            <Link to="/officer/dashboard" className="hover:text-purple-600 transition">Officer Portal</Link>
          </div>
          <p className="text-slate-400">
            &copy; {new Date().getFullYear()} CitizenPortal. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
