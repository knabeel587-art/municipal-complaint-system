import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../utils/errors';
import { StatusBadge, PriorityBadge, CategoryBadge } from '../components/Badges';
import { getMediaUrl, isVideoUrl } from '../utils/media';
import OfficerSidebar from '../components/OfficerSidebar';

const STATUS_OPTIONS = ['Pending', 'In Progress', 'Resolved'];

export default function OfficerComplaintDetails() {
  const { id } = useParams();
  const { isAuthenticated, user } = useAuth();
  const { success, error: toastError } = useToast();
  const navigate = useNavigate();

  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Status update form state
  const [selectedStatus, setSelectedStatus] = useState('Pending');
  const [remark, setRemark] = useState('');
  const [updating, setUpdating] = useState(false);
  const [updateSuccess, setUpdateSuccess] = useState('');
  const [updateError, setUpdateError] = useState('');

  const fetchComplaint = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get(`/complaints/${id}`);
      setComplaint(res.data);
      setSelectedStatus(res.data.status || 'Pending');
      setRemark(res.data.officerRemark || '');
    } catch (err) {
      console.error('Error fetching complaint for officer review:', err);
      const msg = getErrorMessage(err, 'Failed to load complaint details.');
      setError(msg);
      toastError(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated && user?.role === 'officer') {
      fetchComplaint();
    }
  }, [id, isAuthenticated, user]);

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    setUpdateSuccess('');
    setUpdateError('');

    if (!selectedStatus) {
      setUpdateError('Please select a valid status.');
      return;
    }

    setUpdating(true);
    try {
      const res = await api.patch(`/complaints/${id}/status`, {
        status: selectedStatus,
        remark: remark.trim(),
      });

      setComplaint(res.data);
      setSelectedStatus(res.data.status);
      setRemark(res.data.officerRemark || '');
      const msg = `Complaint status updated to "${res.data.status}".`;
      setUpdateSuccess(msg);
      success(msg);
    } catch (err) {
      console.error('Error updating complaint status:', err);
      const msg = getErrorMessage(err, 'Failed to update complaint status.');
      setUpdateError(msg);
      toastError(msg);
    } finally {
      setUpdating(false);
    }
  };

  // Access control guard
  if (!isAuthenticated) {
    return (
      <div className="max-w-md mx-auto my-16 p-8 bg-white rounded-2xl border border-slate-200/80 shadow-sm text-center">
        <div className="text-4xl mb-3">🛡️</div>
        <h2 className="text-xl font-bold text-slate-900 mb-2">Officer Sign In Required</h2>
        <p className="text-xs text-slate-500 mb-6">
          You must be logged in as an officer to review and update municipal complaint records.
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
        <h2 className="text-xl font-bold text-slate-900 mb-2">Access Restricted</h2>
        <p className="text-xs text-slate-500 mb-6">
          Citizen accounts do not have permission to access the Officer Complaint Review console.
        </p>
        <Link
          to="/complaints"
          className="inline-block px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl shadow-xs transition"
        >
          Go to Community Complaints &rarr;
        </Link>
      </div>
    );
  }

  if (loading) {
    return (
      <OfficerSidebar activeTab="dashboard">
        <div className="max-w-3xl mx-auto py-12 px-4 sm:px-6">
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-8 animate-pulse space-y-6">
            <div className="h-5 w-32 bg-slate-200 rounded-full"></div>
            <div className="h-8 w-3/4 bg-slate-200 rounded-xl"></div>
            <div className="h-24 bg-slate-100 rounded-xl"></div>
            <div className="h-32 bg-slate-50 rounded-2xl"></div>
          </div>
        </div>
      </OfficerSidebar>
    );
  }

  if (error || !complaint) {
    return (
      <OfficerSidebar activeTab="dashboard">
        <div className="max-w-md mx-auto my-16 p-8 bg-white rounded-2xl border border-slate-200/80 shadow-sm text-center">
          <div className="text-4xl mb-3">🔍</div>
          <h2 className="text-xl font-bold text-slate-900 mb-2">Complaint Not Found</h2>
          <p className="text-xs text-slate-500 mb-6">
            {error || 'The requested complaint record does not exist.'}
          </p>
          <Link
            to="/officer/dashboard"
            className="inline-block px-5 py-2.5 bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold rounded-xl shadow-xs transition"
          >
            &larr; Back to Officer Dashboard
          </Link>
        </div>
      </OfficerSidebar>
    );
  }

  const rawMedia = complaint.mediaUrl || complaint.imageUrl;
  const resolvedMediaUrl = getMediaUrl(rawMedia);
  const isVideo = isVideoUrl(rawMedia, complaint.mediaType);

  return (
    <OfficerSidebar activeTab="dashboard">
      <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 space-y-6">
        {/* Back Link */}
        <Link
          to="/officer/dashboard"
          className="text-xs font-bold text-purple-700 hover:text-purple-900 inline-flex items-center space-x-1"
        >
          <span>&larr; Back to Officer Dashboard</span>
        </Link>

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
              <span>🕒 <strong>Filed:</strong> {new Date(complaint.createdAt).toLocaleString()}</span>
              <span>👤 <strong>Citizen:</strong> {complaint.createdBy?.name || 'Citizen'}</span>
              <span>👍 <strong>{complaint.upvotes || 0}</strong> Upvotes</span>
            </div>
          </div>

          {/* Grievance Description */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Grievance Description
            </h3>
            <div className="text-slate-800 text-xs sm:text-sm leading-relaxed bg-slate-50/70 p-4 rounded-xl border border-slate-100 whitespace-pre-wrap">
              {complaint.description}
            </div>
          </div>

          {/* Attached Photo or Video Evidence */}
          {resolvedMediaUrl && (
            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                {isVideo ? 'Attached Video Evidence' : 'Attached Photo Evidence'}
              </h3>
              <div className="rounded-2xl overflow-hidden border border-slate-200 bg-black flex items-center justify-center max-h-96 shadow-xs">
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

          {/* Current Officer Remark */}
          {complaint.officerRemark && (
            <div className="border-t border-slate-100 pt-4 space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Current Officer Remark
              </h3>
              <div className="bg-amber-50/80 border border-amber-200 text-amber-900 p-4 rounded-xl text-xs sm:text-sm leading-relaxed shadow-xs">
                {complaint.officerRemark}
              </div>
            </div>
          )}

          {/* Citizen Feedback Display (if received) */}
          {complaint.feedbackGiven && (
            <div className="border-t border-slate-100 pt-4 space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                Citizen Feedback Received
              </h3>
              <div className="bg-emerald-50/70 border border-emerald-200 text-emerald-900 p-4 rounded-xl text-xs sm:text-sm space-y-1.5 shadow-xs">
                <div className="font-bold flex items-center space-x-1.5">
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

          {/* Status Update Action Panel */}
          <div className="border-t border-slate-200 pt-6 space-y-4 bg-purple-50/40 -mx-6 -mb-6 sm:-mx-8 sm:-mb-8 p-6 sm:p-8 rounded-b-2xl">
            <div className="flex items-center space-x-2">
              <span className="text-lg">🛡️</span>
              <h2 className="text-sm font-bold text-slate-900">Officer Status Update & Actions</h2>
            </div>

            {/* Success Banner */}
            {updateSuccess && (
              <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold rounded-xl flex items-center justify-between shadow-xs">
                <div className="flex items-center space-x-2">
                  <span>✅</span>
                  <span>{updateSuccess}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setUpdateSuccess('')}
                  className="text-emerald-600 hover:text-emerald-800 text-xs font-bold"
                >
                  ✕
                </button>
              </div>
            )}

            {/* Error Banner */}
            {updateError && (
              <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold rounded-xl flex items-center justify-between shadow-xs">
                <div className="flex items-center space-x-2">
                  <span>⚠️</span>
                  <span>{updateError}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setUpdateError('')}
                  className="text-rose-600 hover:text-rose-800 text-xs font-bold"
                >
                  ✕
                </button>
              </div>
            )}

            <form onSubmit={handleStatusUpdate} className="space-y-4 text-xs font-medium">
              {/* Status Select */}
              <div>
                <label htmlFor="status" className="block text-slate-700 font-bold uppercase tracking-wider mb-1.5">
                  Resolution Status <span className="text-rose-500">*</span>
                </label>
                <select
                  id="status"
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all font-semibold shadow-xs"
                >
                  {STATUS_OPTIONS.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              {/* Officer Remarks Textarea */}
              <div>
                <label htmlFor="remark" className="block text-slate-700 font-bold uppercase tracking-wider mb-1.5">
                  Official Inspection Remarks & Action Log
                </label>
                <textarea
                  id="remark"
                  rows="3"
                  value={remark}
                  onChange={(e) => setRemark(e.target.value)}
                  placeholder="Detail the actions taken, dispatched crew, repair timeline, or resolution confirmation..."
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all shadow-xs leading-relaxed"
                ></textarea>
              </div>

              <button
                type="submit"
                disabled={updating}
                className="w-full py-3.5 px-4 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl shadow-xs hover:shadow transition-all disabled:opacity-50 flex items-center justify-center space-x-2 text-xs"
              >
                {updating ? (
                  <>
                    <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
                    </svg>
                    <span>Updating Record...</span>
                  </>
                ) : (
                  <span>Update Resolution Status & Remarks</span>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </OfficerSidebar>
  );
}
