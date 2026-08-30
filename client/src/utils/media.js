/**
 * Helper to resolve complaint image and video URLs (handles local uploads and external URLs)
 * @param {string} url 
 * @returns {string|null}
 */
export const getMediaUrl = (url) => {
  if (!url || typeof url !== 'string' || !url.trim()) return null;
  const trimmed = url.trim();

  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:') ||
    trimmed.startsWith('blob:')
  ) {
    return trimmed;
  }

  // Handle local uploaded path (e.g. /uploads/complaint-...)
  const backendBase = import.meta.env.VITE_API_URL
    ? import.meta.env.VITE_API_URL.replace(/\/api\/?$/, '')
    : 'http://localhost:5000';

  const cleanPath = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return `${backendBase}${cleanPath}`;
};

/**
 * Check if a URL or media item is a video
 * @param {string} url 
 * @param {string} mediaType 
 * @returns {boolean}
 */
export const isVideoUrl = (url, mediaType) => {
  if (mediaType === 'video') return true;
  if (!url || typeof url !== 'string') return false;
  const lower = url.toLowerCase();
  return (
    lower.endsWith('.mp4') ||
    lower.endsWith('.webm') ||
    lower.endsWith('.mov') ||
    lower.includes('video/')
  );
};

// Backwards compatibility alias
export const getImageUrl = getMediaUrl;
