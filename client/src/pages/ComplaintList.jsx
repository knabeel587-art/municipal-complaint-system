import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../utils/errors';
import { StatusBadge, PriorityBadge, CategoryBadge } from '../components/Badges';
import { BALOCHISTAN_CITIES } from '../constants/locations';
import { getMediaUrl, isVideoUrl } from '../utils/media';

const CATEGORIES = ['All', 'Road', 'Garbage', 'Water', 'Electricity', 'Other'];
const STATUSES = ['All', 'Pending', 'In Progress', 'Resolved'];
const CITIES = ['All', ...BALOCHISTAN_CITIES];

export default function ComplaintList() {
  const { isAuthenticated } = useAuth();
  const { success, error: toastError, warning } = useToast();
  const navigate = useNavigate();

  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [upvoteError, setUpvoteError] = useState('');

  // Filters and sorting state
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedCity, setSelectedCity] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [areaFilter, setAreaFilter] = useState('');
  const [sortBy, setSortBy] = useState('newest'); // 'newest' | 'priority'

  // Debounced fetch
  const fetchComplaints = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (searchTerm.trim()) params.search = searchTerm.trim();
      if (selectedCategory !== 'All') params.category = selectedCategory;
      if (selectedCity !== 'All') params.city = selectedCity;
      if (selectedStatus !== 'All') params.status = selectedStatus;
      if (areaFilter.trim()) params.area = areaFilter.trim();
      if (sortBy) params.sortBy = sortBy;

      const res = await api.get('/complaints', { params });
      setComplaints(res.data || []);
    } catch (err) {
      console.error('Error fetching complaints:', err);
      const msg = getErrorMessage(err, 'Failed to load community complaints.');
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, [searchTerm, selectedCategory, selectedCity, selectedStatus, areaFilter, sortBy]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchComplaints();
    }, 300);

    return () => clearTimeout(timer);
  }, [fetchComplaints]);

  // Handle Optimistic Upvote
  const handleUpvote = async (id, e) => {
    e.preventDefault();
    e.stopPropagation();
    setUpvoteError('');

    if (!isAuthenticated) {
      warning('Please log in to upvote complaints.');
      navigate('/login', {
        state: { message: 'Please log in to upvote complaints.' },
      });
      return;
    }

    // Save previous state for rollback
    const prevComplaints = [...complaints];

    // Optimistic UI update
    setComplaints((prev) =>
      prev.map((item) => {
        if (item._id === id) {
          const newUpvotes = (item.upvotes || 0) + 1;
          return {
            ...item,
            upvotes: newUpvotes,
            hasUpvoted: true,
          };
        }
        return item;
      })
    );

    try {
      const res = await api.patch(`/complaints/${id}/upvote`);
      // Update with server response including recalculated priority
      setComplaints((prev) =>
        prev.map((item) => (item._id === id ? { ...res.data, hasUpvoted: true } : item))
      );
      success('Complaint upvoted successfully!');
    } catch (err) {
      // Revert optimistic count
      setComplaints(prevComplaints);
      const msg = getErrorMessage(err, 'Failed to upvote complaint. Please try again.');
      setUpvoteError(msg);
      toastError(msg);
    }
  };

  return (
    <div className="max-w-6xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-xl">📋</span>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              Community Grievances
            </h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Browse, search, and upvote civic issues reported across all 32 districts of Balochistan
          </p>
        </div>
        <Link
          to="/complaints/new"
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-xs hover:shadow transition inline-flex items-center space-x-1"
        >
          <span>+ Report Complaint</span>
        </Link>
      </div>

      {/* Upvote error notification */}
      {upvoteError && (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium rounded-2xl flex items-center justify-between shadow-xs">
          <div className="flex items-center space-x-2">
            <span>⚠️</span>
            <span>{upvoteError}</span>
          </div>
          <button
            type="button"
            onClick={() => setUpvoteError('')}
            className="text-rose-500 hover:text-rose-700 text-xs font-bold px-2 py-1"
          >
            ✕
          </button>
        </div>
      )}

      {/* Search and Filters Toolbar (POS Admin Filter Bar style) */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-12 gap-3 text-xs font-medium">
          {/* Search Input */}
          <div className="md:col-span-4">
            <label className="block text-slate-700 font-semibold mb-1">Search Keywords</label>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search title or description..."
              className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all shadow-xs"
            />
          </div>

          {/* City Filter */}
          <div className="md:col-span-2">
            <label className="block text-slate-700 font-semibold mb-1">City / Town</label>
            <select
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all shadow-xs font-medium"
            >
              {CITIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Area Filter */}
          <div className="md:col-span-2">
            <label className="block text-slate-700 font-semibold mb-1">Filter by Area</label>
            <input
              type="text"
              value={areaFilter}
              onChange={(e) => setAreaFilter(e.target.value)}
              placeholder="e.g. Sariab Road..."
              className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all shadow-xs"
            />
          </div>

          {/* Category Dropdown */}
          <div className="md:col-span-2">
            <label className="block text-slate-700 font-semibold mb-1">Category</label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all shadow-xs font-medium"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Status Dropdown */}
          <div className="md:col-span-2">
            <label className="block text-slate-700 font-semibold mb-1">Status</label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all shadow-xs font-medium"
            >
              {STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Sort and Quick Counter */}
        <div className="flex flex-wrap items-center justify-between pt-3 border-t border-slate-100 text-xs">
          <div className="flex items-center space-x-2">
            <span className="font-semibold text-slate-500">Sort By:</span>
            <button
              type="button"
              onClick={() => setSortBy('newest')}
              className={`px-3 py-1.5 rounded-xl font-semibold transition ${
                sortBy === 'newest'
                  ? 'bg-indigo-600 text-white shadow-xs'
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
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              ⚡ Highest Priority Score
            </button>
          </div>

          <div className="text-slate-500 mt-2 sm:mt-0 font-medium">
            Showing <strong className="text-slate-900">{complaints.length}</strong> grievances
          </div>
        </div>
      </div>

      {/* Main Content Area */}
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

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="p-6 bg-white rounded-2xl border border-slate-200/80 shadow-xs animate-pulse space-y-3"
            >
              <div className="flex gap-2">
                <div className="h-5 w-16 bg-slate-200 rounded-full"></div>
                <div className="h-5 w-20 bg-slate-200 rounded-full"></div>
                <div className="h-5 w-24 bg-slate-200 rounded-full"></div>
              </div>
              <div className="h-6 w-2/3 bg-slate-200 rounded-xl"></div>
              <div className="h-4 w-1/3 bg-slate-100 rounded-xl"></div>
            </div>
          ))}
        </div>
      ) : complaints.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-12 text-center text-slate-500 space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center text-2xl mx-auto">
            🔍
          </div>
          <h3 className="text-base font-bold text-slate-900">No complaints match your filters</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Try adjusting your search keywords, city, category, status, or area filters.
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={() => {
                setSearchTerm('');
                setSelectedCategory('All');
                setSelectedCity('All');
                setSelectedStatus('All');
                setAreaFilter('');
                setSortBy('newest');
              }}
              className="px-4 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold rounded-xl transition shadow-xs"
            >
              Clear all filters
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {complaints.map((item) => {
            const rawMedia = item.mediaUrl || item.imageUrl;
            const resolvedMedia = getMediaUrl(rawMedia);
            const isVideo = isVideoUrl(rawMedia, item.mediaType);

            return (
              <div
                key={item._id}
                className="p-6 bg-white rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md hover:border-indigo-200 transition-all flex flex-col md:flex-row justify-between md:items-center gap-4"
              >
                <div className="flex items-start space-x-4 flex-1">
                  {resolvedMedia && (
                    <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden border border-slate-200 bg-slate-900 flex-shrink-0 mt-0.5 flex items-center justify-center shadow-xs">
                      {isVideo ? (
                        <div className="flex flex-col items-center justify-center text-white p-1 text-center">
                          <span className="text-xl">🎬</span>
                          <span className="text-[9px] font-bold uppercase text-slate-300 mt-0.5">Video</span>
                        </div>
                      ) : (
                        <img
                          src={resolvedMedia}
                          alt={item.title}
                          onError={(e) => {
                            e.target.style.display = 'none';
                          }}
                          className="w-full h-full object-cover"
                        />
                      )}
                    </div>
                  )}

                  <div className="space-y-2 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <CategoryBadge category={item.category} />
                      <StatusBadge status={item.status} />
                      <PriorityBadge priority={item.priority} score={item.priorityScore} />
                      <span className="text-[11px] text-slate-400 font-medium">
                        Filed on {new Date(item.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    <h2 className="text-base font-bold text-slate-900 hover:text-indigo-600 transition">
                      <Link to={`/complaints/${item._id}`}>{item.title}</Link>
                    </h2>

                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">{item.description}</p>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-1">
                      <span>
                        📍 <strong className="text-slate-700">{item.area}</strong>
                        {item.city ? `, ${item.city}` : ''}
                      </span>
                      {item.createdBy?.name && (
                        <span>
                          👤 <strong className="text-slate-700">Citizen:</strong> {item.createdBy.name}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Action Buttons: Upvote & Details */}
                <div className="flex items-center md:flex-col justify-between md:justify-center gap-2 pt-3 md:pt-0 border-t md:border-t-0 border-slate-100 flex-shrink-0">
                  <button
                    type="button"
                    onClick={(e) => handleUpvote(item._id, e)}
                    title={isAuthenticated ? 'Upvote this complaint' : 'Login to upvote'}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center space-x-1.5 transition ${
                      item.hasUpvoted
                        ? 'bg-indigo-600 text-white shadow-xs'
                        : 'bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 text-slate-700'
                    }`}
                  >
                    <span>👍</span>
                    <span>{item.upvotes || 0} Upvotes</span>
                  </button>

                  <Link
                    to={`/complaints/${item._id}`}
                    className="px-4 py-2 bg-slate-50 hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 text-xs font-semibold rounded-xl border border-slate-200 hover:border-indigo-200 transition text-center"
                  >
                    View Details &rarr;
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
