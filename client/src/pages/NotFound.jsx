import React from 'react';
import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="max-w-md mx-auto my-16 p-8 bg-white rounded-2xl border border-slate-200/80 shadow-sm text-center">
      <div className="text-5xl font-extrabold text-indigo-600 mb-2">404</div>
      <h2 className="text-xl font-bold text-slate-900 mb-2">Page Not Found</h2>
      <p className="text-xs text-slate-500 mb-6">
        The requested civic page or resource could not be found.
      </p>
      <Link
        to="/"
        className="inline-block px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl shadow-xs transition"
      >
        &larr; Return to Home
      </Link>
    </div>
  );
}
