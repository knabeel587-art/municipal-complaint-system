import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../utils/errors';
import { StatusBadge, PriorityBadge, CategoryBadge } from '../components/Badges';
import { getMediaUrl, isVideoUrl } from '../utils/media';

function InlineFeedbackCard({ complaintId, onFeedbackSubmitted }) {
  const { success, error: toastError } = useToast();
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!rating || rating < 1 || rating > 5) {
      setError('Please select a star rating between 1 and 5.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.patch(`/complaints/${complaintId}/feedback`, {
        rating,
        comment: comment.trim(),
      });
      success('Thank you! Your resolution feedback was submitted successfully.');
      onFeedbackSubmitted(complaintId, res.data);
    } catch (err) {
      console.error('Error submitting feedback:', err);
      const msg = getErrorMessage(err, 'Failed to submit feedback.');
      setError(msg);
      toastError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mt-4 p-4 sm:p-5 bg-emerald-50/70 border border-emerald-200/80 rounded-2xl space-y-3">
      <div className="flex items-center space-x-2">
        <span className="text-base">🌟</span>
        <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-900">
          Has this grievance been satisfactorily resolved?
        </h4>
      </div>
      <p className="text-xs text-emerald-700 leading-relaxed">
        Your rating audits municipal officer efficiency and evaluates civic service quality across Balochistan.
      </p>

      {error && (
        <div className="p-2.5 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-xl">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3">
        {/* Interactive Star Rating */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Your Quality Rating:</label>
          <div className="flex items-center space-x-1.5">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                type="button"
                key={star}
                onClick={() => setRating(star)}
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(0)}
                className="text-2xl transition transform hover:scale-115 focus:outline-none"
                title={`${star} Star${star > 1 ? 's' : ''}`}
              >
                {(hoverRating || rating) >= star ? '⭐' : '☆'}
              </button>
            ))}
            <span className="text-xs font-bold text-emerald-900 ml-2">
              {rating} of 5 Stars
            </span>
          </div>
        </div>

        {/* Comment Textarea */}
        <div>
          <textarea
            rows="2"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Add comments about the officer's resolution speed and workmanship (optional)..."
            className="w-full px-3 py-2 text-xs bg-white border border-emerald-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 shadow-xs"
          ></textarea>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl shadow-xs hover:shadow transition disabled:opacity-50 flex items-center space-x-1.5"
        >
          {submitting ? (
            <>
              <svg className="animate-spin h-3.5 w-3.5 text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
              </svg>
              <span>Submitting Rating...</span>
            </>
          ) : (
            <span>Submit Citizen Feedback</span>
          )}
        </button>
      </form>
    </div>
  );
}

export default function MyComplaints() {
  const { isAuthenticated } = useAuth();
  const { error: toastError } = useToast();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchMyComplaints = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/complaints/mine');
      setComplaints(res.data || []);
    } catch (err) {
      console.error('Error fetching my complaints:', err);
      const msg = getErrorMessage(err, 'Failed to load your complaints.');
      setError(msg);
      toastError(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchMyComplaints();
    } else {
      setLoading(false);
    }
  }, [isAuthenticated]);

  const handleFeedbackSubmitted = (complaintId, updatedComplaint) => {
    setComplaints((prev) =>
      prev.map((c) => (c._id === complaintId ? updatedComplaint : c))
    );
  };

  if (!isAuthenticated) {
    return (
      <div className="max-w-md mx-auto my-16 p-8 bg-white rounded-2xl border border-slate-200/80 shadow-sm text-center">
        <div className="text-4xl mb-3">🔒</div>
        <h2 className="text-xl font-bold text-slate-900 mb-2">Sign in to view your complaints</h2>
        <p className="text-xs text-slate-500 mb-6">
          Track resolution updates, officer remarks, and community upvotes on issues you filed.
        </p>
        <Link
          to="/login"
          state={{ message: 'Please log in to view your complaints.' }}
          className="inline-block px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl shadow-xs transition"
        >
          Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-xl">📁</span>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              My Submitted Grievances
            </h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Manage, track, and provide resolution feedback on issues filed under your citizen profile
          </p>
        </div>
        <Link
          to="/complaints/new"
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-xs hover:shadow transition inline-flex items-center space-x-1"
        >
          <span>+ File New Complaint</span>
        </Link>
      </div>

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-2xl flex items-center justify-between shadow-xs">
          <div className="flex items-center space-x-2">
            <span>⚠️</span>
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={fetchMyComplaints}
            className="font-bold underline hover:text-rose-900 ml-4"
          >
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="p-6 bg-white rounded-2xl border border-slate-200/80 shadow-xs animate-pulse space-y-3"
            >
              <div className="flex gap-2">
                <div className="h-5 w-20 bg-slate-200 rounded-full"></div>
                <div className="h-5 w-24 bg-slate-200 rounded-full"></div>
              </div>
              <div className="h-6 w-3/4 bg-slate-200 rounded-xl"></div>
              <div className="h-4 w-1/2 bg-slate-100 rounded-xl"></div>
            </div>
          ))}
        </div>
      ) : complaints.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-12 text-center text-slate-500 space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center text-2xl mx-auto">
            📋
          </div>
          <h3 className="text-base font-bold text-slate-900">No complaints yet</h3>
          <p className="text-xs max-w-md mx-auto text-slate-400">
            When you report civic issues like damaged roads, uncollected garbage, or water leaks, they will appear here.
          </p>
          <div className="pt-2">
            <Link
              to="/complaints/new"
              className="inline-block px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl shadow-xs transition"
            >
              File your first complaint &rarr;
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {complaints.map((item) => {
            const rawMedia = item.mediaUrl || item.imageUrl;
            const resolvedMedia = getMediaUrl(rawMedia);
            const isVideo = isVideoUrl(rawMedia, item.mediaType);

            // Check if feedback is pending
            const isFeedbackPending =
              item.status === 'Resolved' && item.feedbackPending === true && !item.feedbackGiven;

            return (
              <div
                key={item._id}
                className="p-6 bg-white rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md hover:border-indigo-200 transition-all"
              >
                <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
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
                        <span>👍 <strong className="text-slate-700">{item.upvotes || 0}</strong> Upvotes</span>
                        {item.officerRemark && (
                          <span className="text-amber-800 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200 text-[10px] font-semibold">
                            Officer remark attached
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center md:flex-col justify-end gap-2 flex-shrink-0">
                    <Link
                      to={`/complaints/${item._id}`}
                      className="px-3.5 py-2 bg-slate-100 hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 text-xs font-semibold rounded-xl transition"
                    >
                      View Details &rarr;
                    </Link>
                  </div>
                </div>

                {/* Inline Feedback Form for Resolved Complaints */}
                {isFeedbackPending && (
                  <InlineFeedbackCard
                    complaintId={item._id}
                    onFeedbackSubmitted={handleFeedbackSubmitted}
                  />
                )}

                {/* Display Completed Feedback if already given */}
                {item.feedbackGiven && (
                  <div className="mt-4 p-3.5 bg-emerald-50/70 border border-emerald-200/80 rounded-xl flex items-center justify-between text-xs text-emerald-900">
                    <div className="flex items-center space-x-2">
                      <span>✅</span>
                      <span>
                        <strong>Feedback submitted:</strong> {'⭐'.repeat(item.feedbackRating || 5)} (
                        {item.feedbackRating}/5)
                        {item.feedbackComment && (
                          <span className="text-emerald-700 ml-1">"{item.feedbackComment}"</span>
                        )}
                      </span>
                    </div>
                    <span className="text-emerald-700 font-semibold text-[11px]">Audit Recorded</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
