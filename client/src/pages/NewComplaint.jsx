import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../utils/errors';
import { StatusBadge } from '../components/Badges';
import AreaAutocomplete from '../components/AreaAutocomplete';
import { BALOCHISTAN_CITIES } from '../constants/locations';

const CATEGORIES = ['Road', 'Garbage', 'Water', 'Electricity', 'Other'];

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const ALLOWED_VIDEO_TYPES = ['video/mp4', 'video/webm', 'video/quicktime'];

const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_VIDEO_SIZE_BYTES = 20 * 1024 * 1024; // 20 MB

export default function NewComplaint() {
  const { isAuthenticated, user } = useAuth();
  const { success, error: toastError, warning } = useToast();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState({
    title: '',
    category: 'Road',
    city: 'Quetta',
    area: '',
    description: '',
  });

  const [mediaFile, setMediaFile] = useState(null);
  const [mediaPreview, setMediaPreview] = useState(null);
  const [mediaType, setMediaType] = useState(null); // 'image' | 'video'

  const [duplicates, setDuplicates] = useState([]);
  const [showDuplicateWarning, setShowDuplicateWarning] = useState(false);
  const [isCheckingDuplicate, setIsCheckingDuplicate] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Debounced duplicate complaint check using city + category + area
  useEffect(() => {
    if (!isAuthenticated) return;

    const trimmedArea = formData.area.trim();
    if (!formData.category || !formData.city || !trimmedArea || trimmedArea.length < 2) {
      setDuplicates([]);
      setShowDuplicateWarning(false);
      return;
    }

    const timer = setTimeout(async () => {
      setIsCheckingDuplicate(true);
      try {
        const response = await api.get('/complaints/check-duplicate', {
          params: {
            city: formData.city,
            category: formData.category,
            area: trimmedArea,
          },
        });

        if (response.data && response.data.length > 0) {
          setDuplicates(response.data);
          setShowDuplicateWarning(true);
        } else {
          setDuplicates([]);
          setShowDuplicateWarning(false);
        }
      } catch (err) {
        console.error('Error checking duplicate complaints:', err);
      } finally {
        setIsCheckingDuplicate(false);
      }
    }, 450);

    return () => clearTimeout(timer);
  }, [formData.city, formData.category, formData.area, isAuthenticated]);

  // Clean up object URL preview on unmount or file change
  useEffect(() => {
    return () => {
      if (mediaPreview) {
        URL.revokeObjectURL(mediaPreview);
      }
    };
  }, [mediaPreview]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (error) setError('');
  };

  const handleCityChange = (e) => {
    const newCity = e.target.value;
    setFormData((prev) => ({
      ...prev,
      city: newCity,
      area: '',
    }));
    if (error) setError('');
  };

  const handleAreaChange = (newArea) => {
    setFormData((prev) => ({
      ...prev,
      area: newArea,
    }));
    if (error) setError('');
  };

  const handleMediaChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (error) setError('');

    const ext = '.' + file.name.split('.').pop().toLowerCase();
    const mime = file.type.toLowerCase();

    const isImage = ALLOWED_IMAGE_TYPES.includes(mime) || ['.jpg', '.jpeg', '.png', '.webp'].includes(ext);
    const isVideo = ALLOWED_VIDEO_TYPES.includes(mime) || ['.mp4', '.webm', '.mov'].includes(ext);

    if (!isImage && !isVideo) {
      const msg = 'Invalid file format. Please upload an image (JPG, PNG, WEBP) or a video (MP4, WEBM, MOV).';
      setError(msg);
      toastError(msg);
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    // Enforce size limits: 5 MB for images, 20 MB for videos
    if (isImage && file.size > MAX_IMAGE_SIZE_BYTES) {
      const msg = 'Selected image exceeds the 5 MB limit. Please select a smaller photo.';
      setError(msg);
      toastError(msg);
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    if (isVideo && file.size > MAX_VIDEO_SIZE_BYTES) {
      const msg = 'Selected video exceeds the 20 MB limit. Please select a shorter video clip.';
      setError(msg);
      toastError(msg);
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    // Revoke previous preview URL
    if (mediaPreview) {
      URL.revokeObjectURL(mediaPreview);
    }

    setMediaFile(file);
    setMediaType(isVideo ? 'video' : 'image');
    setMediaPreview(URL.createObjectURL(file));
  };

  const handleRemoveMedia = () => {
    if (mediaPreview) {
      URL.revokeObjectURL(mediaPreview);
    }
    setMediaFile(null);
    setMediaType(null);
    setMediaPreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!isAuthenticated) {
      warning('Please log in to submit a complaint.');
      navigate('/login', {
        state: { message: 'Please log in to submit a complaint.' },
      });
      return;
    }

    if (user?.role === 'officer') {
      const msg = 'Only citizen accounts can submit civic complaints.';
      setError(msg);
      toastError(msg);
      return;
    }

    if (
      !formData.title.trim() ||
      !formData.category ||
      !formData.city ||
      !formData.area.trim() ||
      !formData.description.trim()
    ) {
      const msg = 'Please fill in all required fields (Title, Category, City, Area, Description).';
      setError(msg);
      toastError(msg);
      return;
    }

    setSubmitting(true);
    try {
      const payload = new FormData();
      payload.append('title', formData.title.trim());
      payload.append('category', formData.category);
      payload.append('city', formData.city.trim());
      payload.append('area', formData.area.trim());
      payload.append('description', formData.description.trim());

      if (mediaFile) {
        payload.append('media', mediaFile);
      }

      await api.post('/complaints', payload);

      success('Grievance complaint submitted successfully!');
      // Redirect to citizen's complaint list
      navigate('/complaints/mine');
    } catch (err) {
      const msg = getErrorMessage(err, 'Failed to submit complaint. Please try again.');
      setError(msg);
      toastError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="max-w-md mx-auto my-16 p-8 bg-white rounded-2xl border border-slate-200/80 shadow-sm text-center">
        <div className="text-4xl mb-3">🔒</div>
        <h2 className="text-xl font-bold text-slate-900 mb-2">Authentication Required</h2>
        <p className="text-xs text-slate-500 mb-6">
          You must be signed in as a citizen to file a complaint in the portal.
        </p>
        <Link
          to="/login"
          state={{ message: 'Please log in to file a complaint.' }}
          className="inline-block px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl shadow-xs transition"
        >
          Log In to Continue
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto py-8 px-4 sm:px-6">
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-6">
        <div className="border-b border-slate-100 pb-5">
          <div className="flex items-center space-x-2">
            <span className="text-xl">✍️</span>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              Report a Civic Complaint
            </h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Provide details about the civic grievance in your Balochistan district for municipal inspection and resolution.
          </p>
        </div>

        {error && (
          <div className="p-4 bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium rounded-xl flex items-start space-x-2.5">
            <span className="text-sm">⚠️</span>
            <div className="flex-1">{error}</div>
          </div>
        )}

        {/* Duplicate Warning Card */}
        {showDuplicateWarning && duplicates.length > 0 && (
          <div className="p-5 bg-amber-50/80 border border-amber-200 rounded-2xl space-y-3">
            <div className="flex items-start justify-between">
              <div className="flex items-start space-x-3">
                <span className="text-xl">⚠️</span>
                <div>
                  <h3 className="text-xs font-bold text-amber-900 uppercase tracking-wider">
                    Similar active complaint found in {formData.city}
                  </h3>
                  <p className="text-xs text-amber-700 mt-0.5">
                    An unresolved grievance with similar criteria is already filed. You can review or upvote it instead:
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowDuplicateWarning(false)}
                className="text-amber-600 hover:text-amber-800 text-xs font-bold p-1"
                title="Dismiss warning"
              >
                ✕
              </button>
            </div>

            <div className="space-y-2">
              {duplicates.map((dup) => (
                <div
                  key={dup._id}
                  className="bg-white p-3 rounded-xl border border-amber-200 flex items-center justify-between gap-3 text-xs shadow-2xs"
                >
                  <div className="flex-1 truncate">
                    <span className="font-bold text-slate-900">{dup.title}</span>
                    <span className="text-slate-500 ml-2">📍 {dup.area}, {dup.city || 'Quetta'}</span>
                  </div>
                  <div className="flex items-center space-x-2 flex-shrink-0">
                    <StatusBadge status={dup.status} />
                    <Link
                      to={`/complaints/${dup._id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-indigo-600 hover:text-indigo-800 font-semibold underline text-xs"
                    >
                      View & Upvote &rarr;
                    </Link>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-2 border-t border-amber-200/80 text-right">
              <button
                type="button"
                onClick={() => setShowDuplicateWarning(false)}
                className="text-xs font-semibold text-amber-800 hover:text-amber-900 underline"
              >
                Submit anyway (My complaint is different)
              </button>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5 text-xs font-medium">
          {/* Complaint Title */}
          <div>
            <label htmlFor="title" className="block text-slate-700 font-semibold mb-1.5">
              Complaint Title <span className="text-rose-500">*</span>
            </label>
            <input
              id="title"
              name="title"
              type="text"
              required
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g. Severe water leakage on Main Street near Sector 4"
              className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all shadow-xs"
            />
          </div>

          {/* Category, City, and Area Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Category Field */}
            <div>
              <label htmlFor="category" className="block text-slate-700 font-semibold mb-1.5">
                Category <span className="text-rose-500">*</span>
              </label>
              <select
                id="category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all shadow-xs"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* City Field */}
            <div>
              <label htmlFor="city" className="block text-slate-700 font-semibold mb-1.5">
                City / Town <span className="text-rose-500">*</span>
              </label>
              <select
                id="city"
                name="city"
                required
                value={formData.city}
                onChange={handleCityChange}
                className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all shadow-xs"
              >
                {BALOCHISTAN_CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            {/* Area Autocomplete Field */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label htmlFor="area" className="block text-slate-700 font-semibold">
                  Area / Location <span className="text-rose-500">*</span>
                </label>
                {isCheckingDuplicate && (
                  <span className="text-[10px] text-indigo-600 font-bold animate-pulse">Checking area...</span>
                )}
              </div>
              <AreaAutocomplete
                city={formData.city}
                value={formData.area}
                onChange={handleAreaChange}
                required
                disabled={submitting}
                placeholder={`Type in ${formData.city}...`}
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label htmlFor="description" className="block text-slate-700 font-semibold mb-1.5">
              Detailed Description <span className="text-rose-500">*</span>
            </label>
            <textarea
              id="description"
              name="description"
              rows="4"
              required
              value={formData.description}
              onChange={handleChange}
              placeholder="Detail the civic issue, landmarks, hazards to public health/safety, and impact on residents..."
              className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all shadow-xs leading-relaxed"
            ></textarea>
          </div>

          {/* Photo / Video Evidence Upload */}
          <div>
            <label className="block text-slate-700 font-semibold mb-1.5">
              Upload Photo or Video Evidence <span className="text-slate-400 font-normal">(Optional — Photo ≤ 5 MB, Video ≤ 20 MB)</span>
            </label>

            {!mediaPreview ? (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-slate-200 hover:border-indigo-400 rounded-2xl p-6 text-center cursor-pointer bg-slate-50/50 hover:bg-indigo-50/20 transition-all group"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/jpg,image/png,image/webp,video/mp4,video/webm,video/quicktime,.jpg,.jpeg,.png,.webp,.mp4,.webm,.mov"
                  onChange={handleMediaChange}
                  className="hidden"
                />
                <div className="flex flex-col items-center justify-center space-y-2">
                  <div className="w-11 h-11 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center text-xl group-hover:scale-105 transition-transform shadow-xs">
                    📸
                  </div>
                  <div className="text-xs text-slate-600">
                    <span className="font-bold text-indigo-600 hover:text-indigo-700">Click to browse</span> or drag and drop a media file
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Photos (JPG, PNG, WEBP up to 5 MB) • Videos (MP4, WEBM, MOV up to 20 MB)
                  </p>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="text-lg">{mediaType === 'video' ? '🎬' : '🖼️'}</span>
                    <div>
                      <p className="text-xs font-bold text-slate-900 truncate max-w-xs">
                        {mediaFile?.name}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {mediaFile?.size ? `${(mediaFile.size / (1024 * 1024)).toFixed(2)} MB` : ''} •{' '}
                        <span className="capitalize font-semibold text-indigo-600">{mediaType}</span>
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 underline"
                    >
                      Change
                    </button>
                    <button
                      type="button"
                      onClick={handleRemoveMedia}
                      className="text-xs font-semibold text-rose-600 hover:text-rose-700 underline"
                    >
                      Remove
                    </button>
                  </div>
                </div>

                {/* Media Preview Box */}
                <div className="rounded-xl overflow-hidden border border-slate-200 bg-black flex items-center justify-center max-h-72 shadow-xs">
                  {mediaType === 'video' ? (
                    <video
                      src={mediaPreview}
                      controls
                      preload="metadata"
                      className="w-full max-h-72 object-contain"
                    />
                  ) : (
                    <img
                      src={mediaPreview}
                      alt="Selected photo preview"
                      className="w-full max-h-72 object-contain bg-white"
                    />
                  )}
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/jpg,image/png,image/webp,video/mp4,video/webm,video/quicktime,.jpg,.jpeg,.png,.webp,.mp4,.webm,.mov"
                  onChange={handleMediaChange}
                  className="hidden"
                />
              </div>
            )}
          </div>

          <div className="pt-3">
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl shadow-sm hover:shadow transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2 text-xs"
            >
              {submitting ? (
                <>
                  <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
                  </svg>
                  <span>Submitting Complaint...</span>
                </>
              ) : (
                <span>Submit Grievance for Inspection &rarr;</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
