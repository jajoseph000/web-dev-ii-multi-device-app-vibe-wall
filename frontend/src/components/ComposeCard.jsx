import React from 'react';
import { avatarStyle, getInitials } from '../utils';

// "What's on your mind?" card at the top of the feed.
// Clicking it opens the New Post modal (or the Sign in modal when signed out).
export default function ComposeCard({ user, onOpenCompose, onOpenAuth }) {
  if (!user) {
    return (
      <div className="card border shadow-sm rounded-4 p-3 mb-3 d-flex flex-row align-items-center gap-3">
        <span className="vw-icon-tile rounded-3 bg-primary-subtle text-primary d-inline-flex align-items-center justify-content-center flex-shrink-0">
          <i className="bi bi-people-fill"></i>
        </span>
        <div className="flex-grow-1" style={{ minWidth: 0 }}>
          <div className="fw-bold">Join the conversation</div>
          <small className="text-body-secondary">Sign in to post, like and reply.</small>
        </div>
        <div className="d-flex gap-2 flex-shrink-0">
          <button
            type="button"
            className="btn btn-light border fw-semibold vw-tap px-3 d-none d-sm-inline-block"
            onClick={() => onOpenAuth('login')}
          >
            Sign in
          </button>
          <button type="button" className="btn btn-primary vw-tap px-3" onClick={() => onOpenAuth('register')}>
            Join
          </button>
        </div>
      </div>
    );
  }

  const firstName = user.display_name.split(' ')[0];

  return (
    <div className="card border shadow-sm rounded-4 p-3 mb-3">
      <div className="d-flex align-items-center gap-3">
        <span
          className="vw-avatar rounded-3 fw-bold d-inline-flex align-items-center justify-content-center flex-shrink-0"
          style={avatarStyle(user.display_name)}
        >
          {getInitials(user.display_name)}
        </span>
        <button
          type="button"
          className="btn btn-light border rounded-pill text-start text-body-secondary text-truncate flex-grow-1 px-3 py-2"
          style={{ minWidth: 0, minHeight: '46px' }}
          onClick={onOpenCompose}
        >
          What&apos;s on your mind, {firstName}?
        </button>
      </div>
      <div className="d-flex gap-2 mt-3 pt-3 border-top">
        <button type="button" className="btn btn-sm btn-light fw-semibold text-body-secondary vw-tap d-inline-flex align-items-center gap-1" onClick={onOpenCompose}>
          <i className="bi bi-hash text-primary"></i> Add tags
        </button>
        <button type="button" className="btn btn-sm btn-light fw-semibold text-body-secondary vw-tap d-none d-sm-inline-flex align-items-center gap-1" onClick={onOpenCompose}>
          <i className="bi bi-grid text-success"></i> Category
        </button>
        <button type="button" className="btn btn-primary btn-sm px-3 ms-auto vw-tap d-inline-flex align-items-center gap-1" onClick={onOpenCompose}>
          <i className="bi bi-send-fill"></i> Post
        </button>
      </div>
    </div>
  );
}
