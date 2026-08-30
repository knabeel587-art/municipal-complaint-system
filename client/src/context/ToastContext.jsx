import React, { createContext, useContext, useState, useCallback } from 'react';

const ToastContext = createContext(null);

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const addToast = useCallback(
    (message, type = 'info', duration = 4500) => {
      if (!message) return;

      const id = Date.now() + Math.random().toString(36).substring(2, 9);

      setToasts((prev) => {
        // Prevent duplicate spam of identical message within 2 seconds
        const isDuplicate = prev.some(
          (t) => t.message === message && t.type === type
        );
        if (isDuplicate) return prev;

        return [...prev.slice(-4), { id, message, type }]; // Keep max 5 toasts
      });

      if (duration > 0) {
        setTimeout(() => {
          removeToast(id);
        }, duration);
      }
    },
    [removeToast]
  );

  const success = useCallback((msg, duration) => addToast(msg, 'success', duration), [addToast]);
  const error = useCallback((msg, duration) => addToast(msg, 'error', duration), [addToast]);
  const warning = useCallback((msg, duration) => addToast(msg, 'warning', duration), [addToast]);
  const info = useCallback((msg, duration) => addToast(msg, 'info', duration), [addToast]);

  return (
    <ToastContext.Provider value={{ addToast, success, error, warning, info, removeToast }}>
      {children}
      {/* Toast Notification Container */}
      <div
        aria-live="polite"
        className="fixed top-4 right-4 z-50 flex flex-col space-y-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0"
      >
        {toasts.map((toast) => {
          const typeStyles = {
            success: 'bg-white/95 text-emerald-900 border-emerald-200 shadow-emerald-500/10',
            error: 'bg-white/95 text-rose-900 border-rose-200 shadow-rose-500/10',
            warning: 'bg-white/95 text-amber-900 border-amber-200 shadow-amber-500/10',
            info: 'bg-white/95 text-indigo-900 border-indigo-200 shadow-indigo-500/10',
          };

          const icons = {
            success: '✅',
            error: '❌',
            warning: '⚠️',
            info: 'ℹ️',
          };

          return (
            <div
              key={toast.id}
              className={`pointer-events-auto flex items-start justify-between p-3.5 rounded-2xl border backdrop-blur-md shadow-lg transition-all duration-300 ease-out ${
                typeStyles[toast.type] || typeStyles.info
              }`}
              role="alert"
            >
              <div className="flex items-start space-x-2.5 flex-1 pr-2">
                <span className="text-sm flex-shrink-0 mt-0.5">
                  {icons[toast.type] || 'ℹ️'}
                </span>
                <p className="text-xs font-semibold leading-relaxed">{toast.message}</p>
              </div>
              <button
                type="button"
                onClick={() => removeToast(toast.id)}
                className="text-slate-400 hover:text-slate-700 text-xs font-bold p-1 transition"
                aria-label="Close notification"
              >
                ✕
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};

export default useToast;
