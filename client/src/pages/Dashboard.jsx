import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../utils/errors';
import { StatusBadge, PriorityBadge, CategoryBadge } from '../components/Badges';

export default function Dashboard() {
  const { isAuthenticated, user } = useAuth();
  const { error: toastError } = useToast();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboardData = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/complaints/mine');
      setComplaints(res.data || []);
    } catch (err) {
      console.error('Error loading dashboard data:', err);
      const msg = getErrorMessage(err, 'Failed to load dashboard statistics.');
      setError(msg);
      toastError(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchDashboardData();
    } else {
      setLoading(false);
    }
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    return (
      <div className="max-w-md mx-auto my-16 p-8 bg-white rounded-2xl border border-slate-200/80 shadow-sm text-center">
        <div className="text-4xl mb-3">🔒</div>
        <h2 className="text-xl font-bold text-slate-900 mb-2">Citizen Sign In Required</h2>
        <p className="text-xs text-slate-500 mb-6">
          Please log in to view your citizen dashboard, track complaint metrics, and check municipal updates.
        </p>
        <Link
          to="/login"
          state={{ message: 'Please log in to access your dashboard.' }}
          className="inline-block px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl shadow-xs transition"
        >
          Sign In to Dashboard
        </Link>
      </div>
    );
  }

  // Real metric counts
  const pendingCount = complaints.filter((c) => c.status === 'Pending').length;
  const inProgressCount = complaints.filter((c) => c.status === 'In Progress').length;
  const resolvedCount = complaints.filter((c) => c.status === 'Resolved').length;

  return (
    <div className="max-w-6xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-8">
      {/* Dashboard Greeting Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
        <div>
          <div className="flex items-center space-x-2.5">
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              Welcome, {user?.name || 'Citizen'}
            </h1>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200 uppercase">
              Citizen Portal
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Track and monitor the status of civic grievances you have reported across Balochistan
          </p>
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <Link
            to="/complaints/mine"
            className="flex-1 sm:flex-initial px-3.5 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition text-center shadow-xs"
          >
            My Complaints ({complaints.length})
          </Link>
          <Link
            to="/complaints/new"
            className="flex-1 sm:flex-initial px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-xs hover:shadow transition text-center flex items-center justify-center space-x-1"
          >
            <span>+ Report Issue</span>
          </Link>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-2xl flex items-center justify-between shadow-xs">
          <div className="flex items-center space-x-2">
            <span>⚠️</span>
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={fetchDashboardData}
            className="font-bold underline hover:text-rose-900"
          >
            Retry
          </button>
        </div>
      )}

      {/* 3 Metric Stat Cards (POS Admin style) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        {/* Pending Card */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md hover:border-amber-200 transition-all space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Pending Review
            </span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center text-lg shadow-xs">
              ⏳
            </div>
          </div>
          <div className="text-3xl font-extrabold text-amber-600">
            {loading ? <span className="animate-pulse text-slate-300">...</span> : pendingCount}
          </div>
          <p className="text-[11px] text-slate-400 font-medium">Awaiting municipal officer assessment</p>
        </div>

        {/* In Progress Card */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md hover:border-blue-200 transition-all space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              In Progress
            </span>
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-lg shadow-xs">
              ⚡
            </div>
          </div>
          <div className="text-3xl font-extrabold text-blue-600">
            {loading ? <span className="animate-pulse text-slate-300">...</span> : inProgressCount}
          </div>
          <p className="text-[11px] text-slate-400 font-medium">Dispatched field inspection & repair</p>
        </div>

        {/* Resolved Card */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md hover:border-emerald-200 transition-all space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Resolved
            </span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-lg shadow-xs">
              ✅
            </div>
          </div>
          <div className="text-3xl font-extrabold text-emerald-600">
            {loading ? <span className="animate-pulse text-slate-300">...</span> : resolvedCount}
          </div>
          <p className="text-[11px] text-slate-400 font-medium">Successfully inspected and fixed</p>
        </div>
      </div>

      {/* Recent Activity List Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <h2 className="text-sm font-bold text-slate-900">Recent Grievance Submissions</h2>
            <span className="text-xs text-slate-400">({complaints.length})</span>
          </div>
          {complaints.length > 0 && (
            <Link
              to="/complaints/mine"
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 flex items-center space-x-1"
            >
              <span>View All</span>
              <span>&rarr;</span>
            </Link>
          )}
        </div>

        {loading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="animate-pulse p-4 rounded-xl bg-slate-50 space-y-2">
                <div className="h-4 bg-slate-200 rounded w-1/4"></div>
                <div className="h-5 bg-slate-200 rounded w-2/3"></div>
                <div className="h-3 bg-slate-100 rounded w-1/3"></div>
              </div>
            ))}
          </div>
        ) : complaints.length === 0 ? (
          <div className="text-center py-12 px-4 text-slate-500 space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center text-2xl mx-auto">
              📋
            </div>
            <p className="text-sm font-bold text-slate-800">No complaints submitted yet</p>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              When you report civic issues like damaged roads, garbage, or water shortages, they will appear here with live updates.
            </p>
            <div className="pt-2">
              <Link
                to="/complaints/new"
                className="inline-block px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-xs transition"
              >
                Submit your first complaint &rarr;
              </Link>
            </div>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {complaints.slice(0, 5).map((item) => (
              <div
                key={item._id}
                className="p-5 hover:bg-slate-50/70 transition flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <CategoryBadge category={item.category} />
                    <StatusBadge status={item.status} />
                    <PriorityBadge priority={item.priority} score={item.priorityScore} />
                    <span className="text-[11px] text-slate-400 font-medium">
                      Filed on {new Date(item.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-slate-900 hover:text-indigo-600 transition">
                    <Link to={`/complaints/${item._id}`}>{item.title}</Link>
                  </h3>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                    <span>
                      📍 <strong className="text-slate-700">{item.area}</strong>
                      {item.city ? `, ${item.city}` : ''}
                    </span>
                    <span>👍 <strong className="text-slate-700">{item.upvotes || 0}</strong> Upvotes</span>
                    {item.officerRemark && (
                      <span className="text-amber-800 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200 text-[10px] font-semibold">
                        Officer remark attached
                      </span>
                    )}
                  </div>
                </div>

                <Link
                  to={`/complaints/${item._id}`}
                  className="px-3.5 py-1.5 bg-slate-100 hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 text-xs font-semibold rounded-xl transition flex-shrink-0"
                >
                  View Details &rarr;
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
