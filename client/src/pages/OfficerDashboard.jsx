import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../utils/errors';
import { StatusBadge, PriorityBadge, CategoryBadge } from '../components/Badges';
import { BALOCHISTAN_CITIES } from '../constants/locations';
import OfficerSidebar from '../components/OfficerSidebar';

const CATEGORIES = ['All', 'Road', 'Garbage', 'Water', 'Electricity', 'Other'];
const STATUSES = ['All', 'Pending', 'In Progress', 'Resolved'];
const PRIORITIES = ['All', 'Low', 'Medium', 'High', 'Critical'];
const CITIES = ['All', ...BALOCHISTAN_CITIES];

export default function OfficerDashboard() {
  const { isAuthenticated, user } = useAuth();
  const { success, error: toastError, info } = useToast();
  const navigate = useNavigate();

  // Statistics state
  const [stats, setStats] = useState({
    totalComplaints: 0,
    newToday: 0,
    overdue: 0,
    resolvedThisWeek: 0,
    avgSatisfaction: 0,
    topCategories: [],
    hotspotAreas: [],
  });
  const [statsLoading, setStatsLoading] = useState(true);

  // AI Briefing state
  const [aiSummary, setAiSummary] = useState('');
  const [aiLoading, setAiLoading] = useState(true);
  const [aiSource, setAiSource] = useState('fallback');

  // CSV Export state
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState('');

  // Complaints table state
  const [complaints, setComplaints] = useState([]);
  const [complaintsLoading, setComplaintsLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters state
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [selectedCity, setSelectedCity] = useState('All');
  const [selectedPriority, setSelectedPriority] = useState('All');
  const [areaFilter, setAreaFilter] = useState('');
  const [sortBy, setSortBy] = useState('newest'); // 'newest' | 'priority'

  // Fetch Officer Statistics
  const fetchStats = async () => {
    setStatsLoading(true);
    try {
      const res = await api.get('/complaints/officer-stats');
      setStats(res.data || {});
    } catch (err) {
      console.error('Error fetching officer stats:', err);
    } finally {
      setStatsLoading(false);
    }
  };

  // Fetch AI Operational Briefing (Independent of search/filters)
  const fetchAiSummary = async () => {
    setAiLoading(true);
    try {
      const res = await api.post('/ai/officer-summary');
      setAiSummary(res.data?.summary || '');
      setAiSource(res.data?.source || 'fallback');
    } catch (err) {
      console.error('Error fetching AI briefing:', err);
      setAiSummary(
        'Operational briefing is currently unavailable. Please review the live statistics metrics below.'
      );
    } finally {
      setAiLoading(false);
    }
  };

  // Fetch Complaints with Filters (Debounced)
  const fetchComplaints = useCallback(async () => {
    setComplaintsLoading(true);
    setError('');
    try {
      const params = {};
      if (searchTerm.trim()) params.search = searchTerm.trim();
      if (selectedCategory !== 'All') params.category = selectedCategory;
      if (selectedStatus !== 'All') params.status = selectedStatus;
      if (selectedCity !== 'All') params.city = selectedCity;
      if (selectedPriority !== 'All') params.priority = selectedPriority;
      if (areaFilter.trim()) params.area = areaFilter.trim();
      if (sortBy) params.sortBy = sortBy;

      const res = await api.get('/complaints', { params });
      setComplaints(res.data || []);
    } catch (err) {
      console.error('Error fetching complaints for officer dashboard:', err);
      const msg = getErrorMessage(err, 'Failed to load complaints registry.');
      setError(msg);
    } finally {
      setComplaintsLoading(false);
    }
  }, [searchTerm, selectedCategory, selectedStatus, selectedCity, selectedPriority, areaFilter, sortBy]);

  // Initial Load for Stats and AI Briefing
  useEffect(() => {
    if (isAuthenticated && user?.role === 'officer') {
      fetchStats();
      fetchAiSummary();
    }
  }, [isAuthenticated, user]);

  // Debounced Complaints Query (Doesn't trigger AI briefing)
  useEffect(() => {
    if (isAuthenticated && user?.role === 'officer') {
      const timer = setTimeout(() => {
        fetchComplaints();
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [fetchComplaints, isAuthenticated, user]);

  // Handle Manual Refresh
  const handleRefresh = () => {
    fetchStats();
    fetchAiSummary();
    fetchComplaints();
    info('Dashboard data refreshed.');
  };

  // Handle CSV Download
  const handleDownloadCSV = async () => {
    setExporting(true);
    setExportError('');
    try {
      const params = {};
      if (searchTerm.trim()) params.search = searchTerm.trim();
      if (selectedCategory !== 'All') params.category = selectedCategory;
      if (selectedStatus !== 'All') params.status = selectedStatus;
      if (selectedCity !== 'All') params.city = selectedCity;
      if (selectedPriority !== 'All') params.priority = selectedPriority;
      if (areaFilter.trim()) params.area = areaFilter.trim();

      const response = await api.get('/complaints/export', {
        params,
        responseType: 'blob',
      });

      let filename = `complaints_export_${new Date().toISOString().slice(0, 10)}.csv`;
      const disposition = response.headers['content-disposition'];
      if (disposition && disposition.includes('filename=')) {
        const matches = disposition.match(/filename="?([^"]+)"?/);
        if (matches && matches[1]) {
          filename = matches[1];
        }
      }

      const blob = new Blob([response.data], { type: 'text/csv;charset=utf-8;' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      success('CSV report generated and downloaded successfully.');
    } catch (err) {
      console.error('Error downloading CSV export:', err);
      const msg = getErrorMessage(err, 'Failed to generate CSV export.');
      setExportError(msg);
      toastError(msg);
    } finally {
      setExporting(false);
    }
  };

  // Access control guard
  if (!isAuthenticated) {
    return (
      <div className="max-w-md mx-auto my-16 p-8 bg-white rounded-2xl border border-slate-200/80 shadow-sm text-center">
        <div className="text-4xl mb-3">🛡️</div>
        <h2 className="text-xl font-bold text-slate-900 mb-2">Officer Portal Sign In</h2>
        <p className="text-xs text-slate-500 mb-6">
          Access to the Municipal Officer Dashboard requires verified officer credentials.
        </p>
        <Link
          to="/login"
          state={{ message: 'Please log in with an officer account.' }}
          className="inline-block px-5 py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-semibold text-xs rounded-xl shadow-xs transition"
        >
          Officer Sign In
        </Link>
      </div>
    );
  }

  if (user?.role !== 'officer') {
    return (
      <div className="max-w-md mx-auto my-16 p-8 bg-white rounded-2xl border border-rose-200 shadow-sm text-center">
        <div className="text-4xl mb-3">🚫</div>
        <h2 className="text-xl font-bold text-slate-900 mb-2">Officer Access Only</h2>
        <p className="text-xs text-slate-500 mb-6">
          Your current account is registered as a <strong>Citizen</strong>. The officer dashboard is reserved for municipal authority staff.
        </p>
        <Link
          to="/dashboard"
          className="inline-block px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl shadow-xs transition"
        >
          Go to Citizen Dashboard &rarr;
        </Link>
      </div>
    );
  }

  return (
    <OfficerSidebar activeTab="dashboard">
      <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
          <div>
            <div className="flex items-center space-x-2.5">
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                Municipal Operations Dashboard
              </h1>
              <span className="px-2.5 py-0.5 text-[10px] font-bold bg-purple-50 text-purple-700 rounded-full border border-purple-200 uppercase">
                Officer Level
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Monitor, prioritize, inspect, and update citizen grievances across Balochistan
            </p>
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto justify-between sm:justify-end">
            <button
              type="button"
              onClick={handleRefresh}
              className="px-3.5 py-2 bg-slate-50 border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-100 shadow-xs transition flex items-center space-x-1.5"
            >
              <span>🔄</span>
              <span>Refresh Data</span>
            </button>
            <button
              type="button"
              disabled={exporting}
              onClick={handleDownloadCSV}
              className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-semibold shadow-xs hover:shadow transition flex items-center space-x-1.5 disabled:opacity-50"
              title="Download CSV of current filtered complaints"
            >
              {exporting ? (
                <>
                  <svg className="animate-spin h-3.5 w-3.5 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
                  </svg>
                  <span>Exporting...</span>
                </>
              ) : (
                <>
                  <span>📥</span>
                  <span>Download CSV</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Export Error Alert */}
        {exportError && (
          <div className="p-4 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-2xl flex items-center justify-between shadow-xs">
            <span>⚠️ {exportError}</span>
            <button
              type="button"
              onClick={() => setExportError('')}
              className="text-rose-500 hover:text-rose-700 font-bold"
            >
              ✕
            </button>
          </div>
        )}

        {/* AI Operational Briefing Card */}
        <div className="bg-gradient-to-r from-purple-50/90 via-indigo-50/70 to-blue-50/90 border border-purple-200/80 rounded-2xl p-5 sm:p-6 shadow-xs relative overflow-hidden">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-purple-200/50 pb-3 mb-3">
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-xl bg-purple-600 flex items-center justify-center text-white text-sm shadow-xs">
                ✨
              </div>
              <div>
                <h2 className="text-xs font-bold text-slate-900 flex items-center space-x-2">
                  <span>AI Operational Briefing</span>
                  <span className="text-[10px] font-bold bg-white/80 text-purple-700 px-2 py-0.5 rounded-full border border-purple-200 uppercase tracking-wider">
                    {aiSource === 'ai' ? 'Claude Sonnet' : 'Operations Engine'}
                  </span>
                </h2>
              </div>
            </div>
            <button
              type="button"
              onClick={fetchAiSummary}
              disabled={aiLoading}
              className="text-[11px] font-bold text-purple-700 hover:text-purple-900 underline flex items-center space-x-1"
            >
              <span>{aiLoading ? 'Analyzing workload...' : 'Regenerate Briefing'}</span>
            </button>
          </div>

          {aiLoading ? (
            <div className="space-y-2 animate-pulse py-1">
              <div className="h-4 bg-purple-200/50 rounded-xl w-full"></div>
              <div className="h-4 bg-purple-200/50 rounded-xl w-5/6"></div>
              <div className="h-4 bg-purple-200/50 rounded-xl w-4/6"></div>
            </div>
          ) : (
            <p className="text-xs sm:text-sm text-slate-800 leading-relaxed font-normal">
              {aiSummary || 'All civic services are operating within normal parameters.'}
            </p>
          )}
        </div>

        {/* 4 Stat Metric Cards (POS SaaS style) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* Total Complaints */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md transition-all space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Total Complaints
              </span>
              <div className="w-8 h-8 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center text-base">
                📁
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              {statsLoading ? <span className="animate-pulse text-slate-300">...</span> : stats.totalComplaints}
            </div>
            <p className="text-[11px] text-slate-400">Total portal cases recorded</p>
          </div>

          {/* New Today */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md hover:border-blue-200 transition-all space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                New Today
              </span>
              <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-base">
                ⚡
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-blue-600">
              {statsLoading ? <span className="animate-pulse text-slate-300">...</span> : stats.newToday}
            </div>
            <p className="text-[11px] text-slate-400">Filed in the last 24 hours</p>
          </div>

          {/* Overdue */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md hover:border-rose-200 transition-all space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Overdue (&gt; 3 Days)
              </span>
              <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center text-base">
                ⏳
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-rose-600">
              {statsLoading ? <span className="animate-pulse text-slate-300">...</span> : stats.overdue}
            </div>
            <p className="text-[11px] text-slate-400">Exceeding SLA resolution target</p>
          </div>

          {/* Avg Satisfaction */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md hover:border-emerald-200 transition-all space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Citizen Satisfaction
              </span>
              <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-base">
                ⭐
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-emerald-600">
              {statsLoading ? (
                <span className="animate-pulse text-slate-300">...</span>
              ) : stats.avgSatisfaction > 0 ? (
                `${stats.avgSatisfaction} / 5`
              ) : (
                'N/A'
              )}
            </div>
            <p className="text-[11px] text-slate-400">Verified resolved citizen rating</p>
          </div>
        </div>

        {/* Top Categories & Hotspot Areas Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Top Categories */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center space-x-1.5">
              <span>📊</span>
              <span>Top Complaint Categories</span>
            </h3>
            {stats.topCategories && stats.topCategories.length > 0 ? (
              <div className="space-y-2">
                {stats.topCategories.map((cat, idx) => (
                  <div
                    key={cat.category || idx}
                    className="flex items-center justify-between p-3 bg-slate-50 rounded-xl text-xs"
                  >
                    <span className="font-bold text-slate-800">{cat.category}</span>
                    <span className="font-bold text-purple-700 bg-purple-50 px-2.5 py-1 rounded-full border border-purple-200 text-[11px]">
                      {cat.count} {cat.count === 1 ? 'case' : 'cases'}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic py-2">No category data recorded yet.</p>
            )}
          </div>

          {/* Hotspot Areas */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center space-x-1.5">
              <span>🔥</span>
              <span>Top Hotspot Locations (City + Area)</span>
            </h3>
            {stats.hotspotAreas && stats.hotspotAreas.length > 0 ? (
              <div className="space-y-2">
                {stats.hotspotAreas.map((spot, idx) => (
                  <div
                    key={`${spot.city}-${spot.area}-${idx}`}
                    className="flex items-center justify-between p-3 bg-slate-50 rounded-xl text-xs"
                  >
                    <span className="font-bold text-slate-800">
                      📍 {spot.area}, <span className="text-slate-500 font-medium">{spot.city}</span>
                    </span>
                    <span className="font-bold text-amber-800 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200 text-[11px]">
                      {spot.count} {spot.count === 1 ? 'complaint' : 'complaints'}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic py-2">No location hotspot data yet.</p>
            )}
          </div>
        </div>

        {/* Filters Toolbar */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-12 gap-3 text-xs font-medium">
            {/* Search */}
            <div className="md:col-span-3">
              <label className="block text-slate-700 font-semibold mb-1">Search Keywords</label>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Title or description..."
                className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all shadow-xs"
              />
            </div>

            {/* Category */}
            <div className="md:col-span-2">
              <label className="block text-slate-700 font-semibold mb-1">Category</label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all shadow-xs font-medium"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Status */}
            <div className="md:col-span-2">
              <label className="block text-slate-700 font-semibold mb-1">Status</label>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all shadow-xs font-medium"
              >
                {STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            {/* Priority */}
            <div className="md:col-span-2">
              <label className="block text-slate-700 font-semibold mb-1">Priority</label>
              <select
                value={selectedPriority}
                onChange={(e) => setSelectedPriority(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all shadow-xs font-medium"
              >
                {PRIORITIES.map((pr) => (
                  <option key={pr} value={pr}>
                    {pr}
                  </option>
                ))}
              </select>
            </div>

            {/* City */}
            <div className="md:col-span-3">
              <label className="block text-slate-700 font-semibold mb-1">City / Town</label>
              <select
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all shadow-xs font-medium"
              >
                {CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Sort and quick reset */}
          <div className="flex flex-wrap items-center justify-between pt-3 border-t border-slate-100 text-xs gap-2">
            <div className="flex items-center space-x-2">
              <span className="font-semibold text-slate-500">Sort:</span>
              <button
                type="button"
                onClick={() => setSortBy('newest')}
                className={`px-3 py-1.5 rounded-xl font-semibold transition ${
                  sortBy === 'newest'
                    ? 'bg-purple-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                🕒 Newest First
              </button>
              <button
                type="button"
                onClick={() => setSortBy('priority')}
                className={`px-3 py-1.5 rounded-xl font-semibold transition ${
                  sortBy === 'priority'
                    ? 'bg-purple-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                ⚡ Priority Score
              </button>
            </div>

            <div className="flex items-center space-x-4">
              <span className="text-slate-500 font-medium">
                Matching Complaints: <strong className="text-slate-900">{complaints.length}</strong>
              </span>
              {(searchTerm ||
                selectedCategory !== 'All' ||
                selectedStatus !== 'All' ||
                selectedCity !== 'All' ||
                selectedPriority !== 'All' ||
                areaFilter) && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm('');
                    setSelectedCategory('All');
                    setSelectedStatus('All');
                    setSelectedCity('All');
                    setSelectedPriority('All');
                    setAreaFilter('');
                    setSortBy('newest');
                  }}
                  className="text-xs text-purple-700 hover:text-purple-900 font-bold underline"
                >
                  Reset filters
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Complaints Table & Mobile Cards */}
        {error && (
          <div className="p-4 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-2xl flex items-center justify-between shadow-xs">
            <span>{error}</span>
            <button
              type="button"
              onClick={fetchComplaints}
              className="font-bold underline hover:text-rose-900 ml-4"
            >
              Retry
            </button>
          </div>
        )}

        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">Complaints Registry & Inspection Queue</h2>
            <span className="text-xs text-slate-400 hidden sm:inline">
              Click row to inspect details & record official remarks
            </span>
          </div>

          {complaintsLoading ? (
            <div className="p-6 space-y-3">
              {[1, 2, 3, 4, 5].map((n) => (
                <div key={n} className="animate-pulse p-4 bg-slate-50 rounded-xl flex items-center justify-between">
                  <div className="space-y-2 w-1/3">
                    <div className="h-4 bg-slate-200 rounded w-full"></div>
                    <div className="h-3 bg-slate-100 rounded w-2/3"></div>
                  </div>
                  <div className="h-6 bg-slate-200 rounded-full w-20"></div>
                  <div className="h-6 bg-slate-200 rounded-full w-20"></div>
                  <div className="h-8 bg-slate-200 rounded-xl w-24"></div>
                </div>
              ))}
            </div>
          ) : complaints.length === 0 ? (
            <div className="text-center py-16 px-4 text-slate-500 space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center text-2xl mx-auto">
                📋
              </div>
              <h3 className="text-base font-bold text-slate-900">No complaints match your filters</h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                Try adjusting your search keywords, categories, city, or priority filters.
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm('');
                    setSelectedCategory('All');
                    setSelectedStatus('All');
                    setSelectedCity('All');
                    setSelectedPriority('All');
                    setAreaFilter('');
                    setSortBy('newest');
                  }}
                  className="px-4 py-2 bg-purple-50 hover:bg-purple-100 text-purple-700 text-xs font-semibold rounded-xl transition shadow-xs"
                >
                  Reset filters
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Desktop Table (md and above) */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50/90 border-b border-slate-200/80 text-slate-500 uppercase tracking-wider font-bold text-[11px]">
                      <th className="py-3.5 px-4">Title & Description</th>
                      <th className="py-3.5 px-4">Category</th>
                      <th className="py-3.5 px-4">City / Area</th>
                      <th className="py-3.5 px-4">Status</th>
                      <th className="py-3.5 px-4">Priority</th>
                      <th className="py-3.5 px-4">Upvotes</th>
                      <th className="py-3.5 px-4">Citizen</th>
                      <th className="py-3.5 px-4">Date</th>
                      <th className="py-3.5 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {complaints.map((item) => (
                      <tr
                        key={item._id}
                        onClick={() => navigate(`/officer/complaints/${item._id}`)}
                        className="hover:bg-purple-50/40 cursor-pointer transition"
                      >
                        <td className="py-3.5 px-4 max-w-xs">
                          <div className="font-bold text-slate-900 hover:text-purple-700 line-clamp-1">
                            {item.title}
                          </div>
                          <div className="text-[11px] text-slate-400 line-clamp-1 mt-0.5">
                            {item.description}
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <CategoryBadge category={item.category} />
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <div className="font-bold text-slate-800">{item.area}</div>
                          <div className="text-[11px] text-slate-400">{item.city || 'Quetta'}</div>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <StatusBadge status={item.status} />
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <PriorityBadge priority={item.priority} score={item.priorityScore} />
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap font-bold text-slate-800">
                          👍 {item.upvotes || 0}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap text-slate-600 font-medium">
                          {item.createdBy?.name || 'Citizen'}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap text-slate-400">
                          {new Date(item.createdAt).toLocaleDateString()}
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                          <Link
                            to={`/officer/complaints/${item._id}`}
                            className="inline-block px-3 py-1.5 bg-purple-50 hover:bg-purple-100 text-purple-700 font-bold rounded-xl border border-purple-200 transition text-[11px]"
                          >
                            Manage &rarr;
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Stacked Cards (below md) */}
              <div className="md:hidden divide-y divide-slate-100">
                {complaints.map((item) => (
                  <div
                    key={item._id}
                    onClick={() => navigate(`/officer/complaints/${item._id}`)}
                    className="p-4 hover:bg-slate-50 transition cursor-pointer space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center gap-1.5">
                      <CategoryBadge category={item.category} />
                      <StatusBadge status={item.status} />
                      <PriorityBadge priority={item.priority} score={item.priorityScore} />
                    </div>

                    <h3 className="text-sm font-bold text-slate-900">{item.title}</h3>
                    <p className="text-xs text-slate-500 line-clamp-2">{item.description}</p>

                    <div className="flex flex-wrap items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-100">
                      <div>
                        📍 <strong>{item.area}</strong>, {item.city || 'Quetta'}
                      </div>
                      <div>👍 {item.upvotes || 0} upvotes</div>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-400 pt-0.5">
                      <span>By: {item.createdBy?.name || 'Citizen'}</span>
                      <span>{new Date(item.createdAt).toLocaleDateString()}</span>
                    </div>

                    <div className="pt-1" onClick={(e) => e.stopPropagation()}>
                      <Link
                        to={`/officer/complaints/${item._id}`}
                        className="block w-full text-center py-2 bg-purple-50 hover:bg-purple-100 text-purple-700 text-xs font-bold rounded-xl border border-purple-200 transition"
                      >
                        Manage Complaint &rarr;
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </OfficerSidebar>
  );
}
