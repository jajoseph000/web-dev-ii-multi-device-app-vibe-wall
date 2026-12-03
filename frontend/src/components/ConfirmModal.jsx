import React, { useState } from 'react';
import Modal from './Modal';

export default function ConfirmModal({ open, title, message, confirmLabel = 'Confirm', onConfirm, onClose }) {
  const [busy, setBusy] = useState(false);

  const handleConfirm = async () => {
    setBusy(true);
    try {
      await onConfirm();
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} size="sm">
      <div className="text-center pt-2">
        <div className="vw-icon-tile-lg rounded-4 bg-danger-subtle text-danger d-flex align-items-center justify-content-center mx-auto mb-3">
          <i className="bi bi-trash3"></i>
        </div>
        <h2 className="h5 fw-bold mb-2">{title}</h2>
        <p className="text-body-secondary small mb-4">{message}</p>
        <div className="d-flex gap-2">
          <button type="button" className="btn btn-light border flex-fill fw-semibold vw-tap" onClick={onClose} data-autofocus>
            Cancel
          </button>
          <button type="button" className="btn btn-danger flex-fill fw-semibold vw-tap d-flex align-items-center justify-content-center gap-2" onClick={handleConfirm} disabled={busy}>
            {busy && <span className="spinner-border spinner-border-sm" aria-hidden="true"></span>}
            {confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  );
}
