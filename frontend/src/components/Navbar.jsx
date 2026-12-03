import React, { useEffect, useRef, useState } from 'react';
import { avatarStyle, getInitials } from '../utils';

export default function Navbar({
  totalPosts,
  searchQuery,
  onSearchChange,
  user,
  onOpenAuth,
  onOpenCompose,
  onOpenProfile,
  onLogout
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  // Close the user menu on outside click or Esc
  useEffect(() => {
    if (!menuOpen) return undefined;
    const onDown = (e) => {
      if (!menuRef.current?.contains(e.target)) setMenuOpen(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  const runAndClose = (fn) => () => {
    setMenuOpen(false);
    fn();
  };

  return (
    <nav className="navbar vw-glass border-bottom py-2">
      <div className="container">
        <div className="d-flex align-items-center justify-content-between w-100 gap-2 flex-wrap">
          {/* Brand logo */}
          <div className="d-flex align-items-center gap-2">
            <span className="vw-brand-badge rounded-3 text-white fs-5 d-inline-flex align-items-center justify-content-center">
              <i className="bi bi-chat-square-heart-fill"></i>
            </span>
            <div>
              <span className="fw-bold fs-5 d-block lh-1">VibeWall</span>
              <small className="text-body-secondary d-none d-sm-block" style={{ fontSize: '0.72rem' }}>
                Community Status Feed
              </small>
            </div>
            <span className="badge rounded-pill text-bg-light border ms-1 d-none d-sm-inline-block">
              {totalPosts} {totalPosts === 1 ? 'Post' : 'Posts'}
            </span>
          </div>

          {/* Account area (stays on the first row on phones) */}
          <div className="d-flex align-items-center gap-2 order-lg-last">
            {user ? (
              <React.Fragment key="signed-in">
                <button
                  type="button"
                  className="btn btn-primary vw-tap px-3 d-inline-flex align-items-center gap-1 text-nowrap"
                  onClick={onOpenCompose}
                >
                  <i className="bi bi-plus-lg"></i>
                  <span>Post</span>
                </button>

                <div className="dropdown" ref={menuRef}>
                  <button
                    type="button"
                    className="btn btn-light border vw-tap d-inline-flex align-items-center gap-2 py-1 ps-1 pe-2"
                    onClick={() => setMenuOpen((o) => !o)}
                    aria-haspopup="menu"
                    aria-expanded={menuOpen}
                    aria-label="Account menu"
                  >
                    <span
                      className="vw-avatar vw-avatar-sm rounded-3 fw-bold d-inline-flex align-items-center justify-content-center"
                      style={avatarStyle(user.display_name)}
                    >
                      {getInitials(user.display_name)}
                    </span>
                    <span className="d-none d-md-inline fw-semibold small text-truncate" style={{ maxWidth: '110px' }}>
                      {user.display_name.split(' ')[0]}
                    </span>
                    <i className="bi bi-chevron-down small text-body-secondary"></i>
                  </button>

                  {menuOpen && (
                    <ul
                      className="dropdown-menu dropdown-menu-end show vw-menu border-0 shadow rounded-4 p-2 mt-2"
                      data-bs-popper="static"
                      role="menu"
                    >
                      <li className="px-3 py-2">
                        <div className="fw-bold small text-truncate">{user.display_name}</div>
                        <small className="text-body-secondary">@{user.username}</small>
                      </li>
                      <li>
                        <hr className="dropdown-divider" />
                      </li>
                      <li>
                        <button type="button" role="menuitem" className="dropdown-item rounded-3 py-2 fw-semibold d-flex align-items-center gap-2" onClick={runAndClose(onOpenProfile)}>
                          <i className="bi bi-person-circle"></i> My profile
                        </button>
                      </li>
                      <li>
                        <button type="button" role="menuitem" className="dropdown-item rounded-3 py-2 fw-semibold d-flex align-items-center gap-2" onClick={runAndClose(onOpenCompose)}>
                          <i className="bi bi-pencil-square"></i> New post
                        </button>
                      </li>
                      <li>
                        <button type="button" role="menuitem" className="dropdown-item rounded-3 py-2 fw-semibold d-flex align-items-center gap-2 text-danger" onClick={runAndClose(onLogout)}>
                          <i className="bi bi-box-arrow-right"></i> Log out
                        </button>
                      </li>
                    </ul>
                  )}
                </div>
              </React.Fragment>
            ) : (
              <React.Fragment key="signed-out">
                <button
                  type="button"
                  className="btn btn-light border fw-semibold px-3 vw-tap text-nowrap"
                  onClick={() => onOpenAuth('login')}
                >
                  Sign in
                </button>
                <button
                  type="button"
                  className="btn btn-primary px-3 vw-tap text-nowrap"
                  onClick={() => onOpenAuth('register')}
                >
                  Register
                </button>
              </React.Fragment>
            )}
          </div>

          {/* Search: full-width second row on phones, inline on desktop */}
          <div className="vw-nav-search">
            <div className="input-group">
              <span className="input-group-text bg-body-tertiary text-body-secondary">
                <i className="bi bi-search" style={{ fontSize: '0.85rem' }}></i>
              </span>
              <input
                type="search"
                className="form-control bg-body-tertiary border-start-0 ps-0 vw-tap"
                placeholder="Search posts or authors..."
                aria-label="Search posts"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
              />
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
