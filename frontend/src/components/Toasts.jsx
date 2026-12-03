import React from 'react';

// Notifications using Bootstrap's .toast-container / .toast markup.
// App.jsx adds and removes them, so Bootstrap's JS is not needed.
export default function Toasts({ toasts, onDismiss }) {
  return (
    <div className="toast-container position-fixed bottom-0 end-0 p-3" aria-live="polite">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`toast show vw-toast border-0 rounded-4 shadow ${t.type === 'error' ? 'text-bg-danger' : 'text-bg-dark'}`}
          role="status"
        >
          <div className="d-flex align-items-center">
            <div className="toast-body d-flex align-items-center gap-2 fw-semibold flex-grow-1">
              <i
                className={`bi ${t.type === 'error' ? 'bi-exclamation-circle-fill' : 'bi-check-circle-fill text-success'}`}
              ></i>
              <span>{t.message}</span>
            </div>
            <button
              type="button"
              className="btn-close btn-close-white me-3 flex-shrink-0"
              onClick={() => onDismiss(t.id)}
              aria-label="Dismiss"
            ></button>
          </div>
        </div>
      ))}
    </div>
  );
}
