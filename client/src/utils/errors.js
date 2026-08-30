/**
 * Extract clean, user-friendly error message from Axios / API errors
 * @param {Error|Object} error 
 * @param {string} fallbackMsg 
 * @returns {string}
 */
export const getErrorMessage = (error, fallbackMsg = 'An unexpected error occurred. Please try again.') => {
  if (!error) return fallbackMsg;

  // 1. Backend API response error
  if (error.response?.data?.message && typeof error.response.data.message === 'string') {
    return error.response.data.message;
  }

  // 2. Network / Server unavailable error
  if (error.code === 'ERR_NETWORK' || error.message?.includes('Network Error')) {
    return 'Unable to connect to the server. Please check your internet connection or try again later.';
  }

  // 3. Request timeout
  if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
    return 'The request timed out. Please try again.';
  }

  // 4. Standard Error object message
  if (error.message && typeof error.message === 'string' && !error.message.includes('[object')) {
    return error.message;
  }

  return fallbackMsg;
};

export default getErrorMessage;
