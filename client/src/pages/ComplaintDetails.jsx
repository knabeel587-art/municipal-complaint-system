import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../utils/errors';
import { StatusBadge, PriorityBadge, CategoryBadge } from '../components/Badges';
import { getMediaUrl, isVideoUrl } from '../utils/media';

export default function ComplaintDetails() {
  const { id } = useParams();
  const { isAuthenticated } = useAuth();
  const { success, error: toastError, warning } = useToast();
  const navigate = useNavigate();

  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [upvoteError, setUpvoteError] = useState('');
  const [hasUpvoted, setHasUpvoted] = useState(false);

  const fetchComplaint = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get(`/complaints/${id}`);
      setComplaint(res.data);
    } catch (err) {
      console.error('Error fetching complaint:', err);
      const msg = getErrorMessage(err, 'Failed to load complaint details.');
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaint();
  }, [id]);

  const handleUpvote = async () => {
    setUpvoteError('');

    if (!isAuthenticated) {
      warning('Please log in to upvote community complaints.');
      navigate('/login', {
        state: { message: 'Please log in to upvote this complaint.' },
      });
      return;
    }

    if (!complaint) return;

    // Optimistic UI update
    const prevComplaint = { ...complaint };
    setComplaint((prev) => ({
      ...prev,
      upvotes: (prev.upvotes || 0) + 1,
    }));
    setHasUpvoted(true);

    try {
      const res = await api.patch(`/complaints/${id}/upvote`);
      setComplaint(res.data);
      success('Complaint upvoted successfully!');
    } catch (err) {
      // Revert optimistic count
      setComplaint(prevComplaint);
      setHasUpvoted(false);
      const msg = getErrorMessage(err, 'Failed to upvote complaint. Please try again.');
      setUpvoteError(msg);
      toastError(msg);
    }
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto py-12 px-4 sm:px-6">
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 sm:p-8 animate-pulse space-y-6">
          <div className="h-5 w-32 bg-slate-200 rounded-full"></div>
          <div className="h-8 w-3/4 bg-slate-200 rounded-xl"></div>
          <div className="h-24 bg-slate-100 rounded-xl"></div>
          <div className="h-6 w-1/2 bg-slate-200 rounded-full"></div>
        </div>
      </div>
    );
  }

  if (error || !complaint) {
    return (
      <div className="max-w-md mx-auto my-16 p-8 bg-white rounded-2xl border border-slate-200/80 shadow-sm text-center">
        <div className="text-4xl mb-3">🔍</div>
        <h2 className="text-xl font-bold text-slate-900 mb-2">Complaint Not Found</h2>
        <p className="text-xs text-slate-500 mb-6">
          {error || 'The complaint you are looking for does not exist or has been removed.'}
        </p>
        <Link
          to="/complaints"
          className="inline-block px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl shadow-xs transition"
        >
          &larr; Back to community complaints
        </Link>
      </div>
    );
  }

  const rawMedia = complaint.mediaUrl || complaint.imageUrl;
  const resolvedMediaUrl = getMediaUrl(rawMedia);
  const isVideo = isVideoUrl(rawMedia, complaint.mediaType);

  return (
    <div className="max-w-3xl mx-auto py-8 px-4 sm:px-6 space-y-4">
      {/* Back link */}
      <Link
        to="/complaints"
        className="text-xs font-bold text-indigo-600 hover:text-indigo-700 inline-flex items-center space-x-1 transition"
      >
        <span>&larr; Back to community complaints</span>
      </Link>

      {/* Upvote error message */}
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

      {/* Complaint Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 sm:p-8 space-y-6">
        {/* Header Badges */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex flex-wrap items-center gap-2">
            <CategoryBadge category={complaint.category} />
            <StatusBadge status={complaint.status} />
            <PriorityBadge priority={complaint.priority} score={complaint.priorityScore} />
          </div>
          <span className="text-xs text-slate-400 font-mono">Case #{complaint._id.slice(-6)}</span>
        </div>

        {/* Title and Metadata */}
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 mb-2 leading-tight tracking-tight">
            {complaint.title}
          </h1>
          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
            <span>
              📍 <strong>Location:</strong> {complaint.area}
              {complaint.city ? `, ${complaint.city}` : ''}
            </span>
            <span>🕒 <strong>Reported:</strong> {new Date(complaint.createdAt).toLocaleString()}</span>
            {complaint.createdBy?.name && (
              <span>👤 <strong>Citizen:</strong> {complaint.createdBy.name}</span>
            )}
          </div>
        </div>

        {/* Description */}
        <div className="space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Grievance Description
          </h3>
          <div className="text-slate-800 text-xs sm:text-sm leading-relaxed bg-slate-50/70 p-4 rounded-xl border border-slate-100 whitespace-pre-wrap">
            {complaint.description}
          </div>
        </div>

        {/* Attached Photo or Video */}
        {resolvedMediaUrl && (
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              {isVideo ? 'Attached Video Evidence' : 'Attached Photo Evidence'}
            </h3>
            <div className="rounded-2xl overflow-hidden border border-slate-200 bg-black flex items-center justify-center shadow-xs">
              {isVideo ? (
                <video
                  src={resolvedMediaUrl}
                  controls
                  preload="metadata"
                  className="w-full max-h-96 object-contain"
                />
              ) : (
                <img
                  src={resolvedMediaUrl}
                  alt={complaint.title}
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = 'https://placehold.co/600x400?text=Image+Unavailable';
                  }}
                  className="w-full h-auto object-cover max-h-96 rounded-2xl"
                />
              )}
            </div>
          </div>
        )}

        {/* Upvote & Action Bar */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={handleUpvote}
            className={`px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center space-x-2 transition ${
              hasUpvoted
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 text-slate-800'
            }`}
          >
            <span>👍</span>
            <span>Upvote Grievance ({complaint.upvotes || 0})</span>
          </button>
          <span className="text-xs text-slate-500 font-medium">
            Dynamic Score: <strong className="text-slate-900">{complaint.priorityScore ?? 0}</strong>
          </span>
        </div>

        {/* Officer Remarks Section */}
        <div className="border-t border-slate-100 pt-5 space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center space-x-1.5">
            <span>🛡️</span>
            <span>Municipal Officer Remarks & Inspection Notes</span>
          </h3>
          {complaint.officerRemark ? (
            <div className="bg-amber-50/80 border border-amber-200 text-amber-900 p-4 rounded-xl text-xs sm:text-sm leading-relaxed shadow-xs">
              {complaint.officerRemark}
            </div>
          ) : (
            <p className="text-xs text-slate-400 italic bg-slate-50 p-3.5 rounded-xl border border-slate-100">
              No remarks have been recorded by the assigned municipal officer yet.
            </p>
          )}
        </div>

        {/* Citizen Feedback Section (if resolved) */}
        {complaint.feedbackGiven && (
          <div className="border-t border-slate-100 pt-5 space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-800">
              Citizen Resolution Feedback
            </h3>
            <div className="bg-emerald-50/70 border border-emerald-200 text-emerald-900 p-4 rounded-xl text-xs sm:text-sm space-y-1.5 shadow-xs">
              <div className="flex items-center space-x-1.5 font-bold">
                <span>Rating:</span>
                <span>{'⭐'.repeat(complaint.feedbackRating || 5)}</span>
                <span className="text-xs text-emerald-700">({complaint.feedbackRating}/5)</span>
              </div>
              {complaint.feedbackComment && (
                <p className="text-xs text-emerald-800 italic leading-relaxed">
                  "{complaint.feedbackComment}"
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
