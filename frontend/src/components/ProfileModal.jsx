import React, { useEffect, useState } from 'react';
import Modal from './Modal';
import { request } from '../api';
import { avatarStyle, getInitials } from '../utils';

export default function ProfileModal({ open, user, onClose, onLogout }) {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    if (!open) return undefined;
    let cancelled = false;
    request('/auth/me')
      .then((data) => {
        if (!cancelled) setStats(data.stats);
      })
      .catch(() => {
        if (!cancelled) setStats(null);
      });
    return () => {
      cancelled = true;
    };
  }, [open]);

  if (!user) return null;

  return (
    <Modal open={open} onClose={onClose} size="sm">
      <div className="text-center pt-2">
        <div className="vw-avatar vw-avatar-lg rounded-4 fw-bold d-flex align-items-center justify-content-center mx-auto mb-3" style={avatarStyle(user.display_name)}>
          {getInitials(user.display_name)}
        </div>
        <h2 className="h5 fw-bold mb-0">{user.display_name}</h2>
        <p className="text-body-secondary small mb-1">@{user.username}</p>
        <p className="text-body-secondary small mb-3">
          <i className="bi bi-envelope me-1"></i>
          {user.email}
        </p>

        <div className="row g-2 mb-3">
          <div className="col-6">
            <div className="bg-body-tertiary border rounded-3 p-3">
              <div className="fs-4 fw-bolder text-primary">{stats ? stats.posts : '–'}</div>
              <small className="text-body-secondary">Posts</small>
            </div>
          </div>
          <div className="col-6">
            <div className="bg-body-tertiary border rounded-3 p-3">
              <div className="fs-4 fw-bolder text-primary">{stats ? stats.likes_received : '–'}</div>
              <small className="text-body-secondary">Likes received</small>
            </div>
          </div>
        </div>

        <p className="text-body-secondary small mb-3">
          <i className="bi bi-calendar3 me-1"></i>
          Member since{' '}
          {new Date(user.created_at).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
        </p>

        <button type="button" className="btn btn-outline-danger w-100 fw-semibold vw-tap d-flex align-items-center justify-content-center gap-2" onClick={onLogout}>
          <i className="bi bi-box-arrow-right"></i>
          Log out
        </button>
      </div>
    </Modal>
  );
}
