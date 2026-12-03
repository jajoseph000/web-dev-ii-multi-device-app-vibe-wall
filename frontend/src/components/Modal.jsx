import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

// Reusable modal built on Bootstrap's .modal / .modal-dialog / .modal-content markup.
// React controls when it is shown (no Bootstrap JS needed). It closes on Esc or a
// backdrop click, locks page scroll, focuses the first field, and turns into a
// bottom sheet on phones (see App.css).
export default function Modal({ open, onClose, title, subtitle, icon, children, size = 'md' }) {
  const panelRef = useRef(null);
  // Keep the latest onClose in a ref so the effect below runs only when `open`
  // changes. Otherwise a parent passing a new onClose each render would re-run
  // the effect and steal focus back to the [data-autofocus] field.
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return undefined;

    const onKey = (e) => {
      if (e.key === 'Escape') onCloseRef.current();
    };
    document.addEventListener('keydown', onKey);

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const previouslyFocused = document.activeElement;
    const t = setTimeout(() => {
      const target =
        panelRef.current?.querySelector('[data-autofocus]') ||
        panelRef.current?.querySelector('input, textarea, select');
      target?.focus();
    }, 60);

    return () => {
      clearTimeout(t);
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus?.();
    };
  }, [open]);

  if (!open) return null;

  // A click on the dark area (the .modal itself or the empty part of .modal-dialog) closes it
  const handleBackdrop = (e) => {
    if (e.target === e.currentTarget || e.target.classList.contains('modal-dialog')) onClose();
  };

  return createPortal(
    <>
      <div className="modal-backdrop fade show vw-modal-backdrop"></div>
      <div className="modal fade show d-block vw-modal" tabIndex={-1} onMouseDown={handleBackdrop}>
        <div className={`modal-dialog modal-dialog-centered ${size === 'sm' ? 'vw-dialog-sm' : ''}`}>
          <div
            ref={panelRef}
            className="modal-content border-0 rounded-4 p-4"
            role="dialog"
            aria-modal="true"
            aria-label={title || 'Dialog'}
          >
            <div className="vw-modal-grip rounded-pill bg-secondary-subtle" aria-hidden="true"></div>

            {title ? (
              <div className="modal-header border-0 p-0 mb-3 align-items-start gap-3">
                <div className="d-flex align-items-center gap-3 flex-grow-1" style={{ minWidth: 0 }}>
                  {icon && (
                    <span className="vw-icon-tile rounded-3 bg-primary-subtle text-primary d-inline-flex align-items-center justify-content-center flex-shrink-0">
                      <i className={`bi ${icon}`}></i>
                    </span>
                  )}
                  <div style={{ minWidth: 0 }}>
                    <h2 className="modal-title h5 fw-bold mb-0">{title}</h2>
                    {subtitle && <small className="text-body-secondary">{subtitle}</small>}
                  </div>
                </div>
                <button type="button" className="btn-close flex-shrink-0" onClick={onClose} aria-label="Close"></button>
              </div>
            ) : (
              <button
                type="button"
                className="btn-close position-absolute top-0 end-0 m-3"
                onClick={onClose}
                aria-label="Close"
              ></button>
            )}

            <div className="modal-body p-0">{children}</div>
          </div>
        </div>
      </div>
    </>,
    document.body
  );
}
