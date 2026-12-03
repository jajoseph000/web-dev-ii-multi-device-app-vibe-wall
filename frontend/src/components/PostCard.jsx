import React, { useState } from 'react';
import { avatarStyle, getInitials, formatTimeAgo } from '../utils';

const CATEGORY_STYLES = {
  Coding: 'bg-primary-subtle text-primary border-primary-subtle',
  CampusLife: 'bg-success-subtle text-success border-success-subtle',
  Design: 'bg-info-subtle text-info-emphasis border-info-subtle',
  Motivation: 'bg-warning-subtle text-warning-emphasis border-warning-subtle',
  General: 'bg-secondary-subtle text-secondary-emphasis border-secondary-subtle'
};

const MIN_COMMENT = 2;
const MAX_COMMENT = 255;

// Same rules as the server, so most mistakes are caught before sending
function validateComment(text, comments, userId) {
  const clean = text.trim().replace(/\s+/g, ' ');
  if (!clean) return 'Please write a reply first.';
  if (clean.length < MIN_COMMENT) return `Reply must be at least ${MIN_COMMENT} characters.`;
  if (clean.length > MAX_COMMENT) return `Reply must be at most ${MAX_COMMENT} characters.`;
  if (comments.some((c) => c.user_id === userId && c.comment_text === clean)) {
    return 'You already posted this reply.';
  }
  return '';
}

export default function PostCard({ post, user, onLike, onAddComment, onDelete, onRequireAuth, onTagClick }) {
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [isCommenting, setIsCommenting] = useState(false);
  const [commentError, setCommentError] = useState('');
  const [touched, setTouched] = useState(false);
  const [pop, setPop] = useState(false);

  const badgeClass = CATEGORY_STYLES[post.mood_tag] || CATEGORY_STYLES.General;
  const comments = post.comments || [];
  const tags = post.tags || [];
  const isOwner = Boolean(user && post.user_id === user.id);

  const liveError = user ? validateComment(commentText, comments, user.id) : '';
  const shownError = commentError || (touched && commentText ? liveError : '');
  const length = commentText.trim().replace(/\s+/g, ' ').length;

  const handleLikeClick = () => {
    if (!user) {
      onRequireAuth('Sign in to like posts. Each account can like a post once.');
      return;
    }
    setPop(true);
    setTimeout(() => setPop(false), 350);
    onLike(post.id);
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    setTouched(true);
    if (!user) {
      onRequireAuth('Sign in to reply to posts.');
      return;
    }
    if (liveError) {
      setCommentError(liveError);
      return;
    }

    setCommentError('');
    setIsCommenting(true);
    try {
      const created = await onAddComment(post.id, { comment_text: commentText.trim().replace(/\s+/g, ' ') });
      if (created) {
        setCommentText('');
        setTouched(false);
      }
    } catch (err) {
      setCommentError(err.message);
    } finally {
      setIsCommenting(false);
    }
  };

  return (
    <article className="card border shadow-sm rounded-4 vw-post-card p-3 p-md-4 mb-3">
      {/* Header */}
      <div className="d-flex align-items-start justify-content-between gap-2 mb-3">
        <div className="d-flex align-items-center gap-3" style={{ minWidth: 0 }}>
          <div className="vw-avatar rounded-3 fw-bold d-inline-flex align-items-center justify-content-center flex-shrink-0" style={avatarStyle(post.author_name)}>
            {getInitials(post.author_name)}
          </div>
          <div style={{ minWidth: 0 }}>
            <h3 className="h6 fw-bold mb-0 text-truncate">
              {post.author_name}
              {isOwner && <span className="badge rounded-pill bg-primary-subtle text-primary ms-2 align-middle">You</span>}
            </h3>
            <small className="text-body-secondary text-truncate d-block">
              {post.author_username ? `@${post.author_username} · ` : ''}
              {formatTimeAgo(post.created_at)}
            </small>
          </div>
        </div>

        <span className={`badge rounded-pill border px-3 py-2 fw-semibold flex-shrink-0 ${badgeClass}`} title="Category">
          {post.mood_tag === 'CampusLife' ? 'Campus Life' : post.mood_tag}
        </span>
      </div>

      {/* Title (optional) + Body */}
      {post.title && <h4 className="h5 fw-bold lh-sm text-break mb-2">{post.title}</h4>}
      <p className="mb-2 fs-6 lh-lg text-break" style={{ whiteSpace: 'pre-wrap' }}>
        {post.content}
      </p>

      {/* Tags */}
      {tags.length > 0 && (
        <div className="d-flex flex-wrap gap-1 mb-3">
          {tags.map((tag) => (
            <button key={tag} type="button" className="btn btn-sm btn-link fw-semibold text-decoration-none px-2 py-0" onClick={() => onTagClick(tag)} title={`Show posts tagged #${tag}`}>
              #{tag}
            </button>
          ))}
        </div>
      )}
      {tags.length === 0 && <div className="mb-3"></div>}

      {/* Action Buttons */}
      <div className="d-flex align-items-center justify-content-between pt-2 border-top">
        <div className="d-flex align-items-center gap-2">
          <button
            type="button"
            className={`btn btn-sm vw-tap fw-semibold d-inline-flex align-items-center gap-2 px-3 ${
              post.liked_by_me ? 'btn-outline-danger bg-danger-subtle' : 'btn-light border'
            } ${pop ? 'vw-pop' : ''}`}
            onClick={handleLikeClick}
            aria-pressed={Boolean(post.liked_by_me)}
            aria-label={post.liked_by_me ? 'Remove your like' : 'Like post'}
            title={post.liked_by_me ? 'You liked this. Click again to remove your like.' : 'Like'}
          >
            <i className={`bi ${post.liked_by_me ? 'bi-heart-fill' : 'bi-heart'}`}></i>
            <span>{post.likes}</span>
            <span className="d-none d-sm-inline">{post.liked_by_me ? 'Liked' : 'Like'}</span>
          </button>

          <button
            type="button"
            className={`btn btn-sm vw-tap fw-semibold d-inline-flex align-items-center gap-2 px-3 ${
              showComments ? 'btn-outline-primary bg-primary-subtle' : 'btn-light border'
            }`}
            onClick={() => setShowComments((prev) => !prev)}
            aria-expanded={showComments}
          >
            <i className="bi bi-chat-left-text"></i>
            <span>
              {comments.length} {comments.length === 1 ? 'Reply' : 'Replies'}
            </span>
          </button>
        </div>

        {isOwner && (
          <button
            type="button"
            className="btn btn-sm btn-outline-danger vw-tap px-3"
            title="Delete post"
            aria-label="Delete post"
            onClick={() => onDelete(post)}
          >
            <i className="bi bi-trash3"></i>
          </button>
        )}
      </div>

      {/* Collapsible Comments Section */}
      {showComments && (
        <div className="mt-3 pt-3 border-top">
          {comments.length > 0 ? (
            <div className="d-flex flex-column gap-2 mb-3">
              {comments.map((c) => (
                <div key={c.id} className="d-flex gap-2">
                  <span className="vw-avatar vw-avatar-xs rounded-3 fw-bold d-inline-flex align-items-center justify-content-center flex-shrink-0" style={avatarStyle(c.commenter_name)}>
                    {getInitials(c.commenter_name)}
                  </span>
                  <div className="bg-body-tertiary border rounded-3 p-2 px-3 flex-grow-1" style={{ minWidth: 0 }}>
                    <div className="d-flex align-items-center justify-content-between gap-2">
                      <span className="fw-bold small text-truncate">
                        {c.commenter_name}
                        {user && c.user_id === user.id && <span className="badge rounded-pill bg-primary-subtle text-primary ms-1">You</span>}
                      </span>
                      <small className="text-body-secondary flex-shrink-0" style={{ fontSize: '0.72rem' }}>
                        {formatTimeAgo(c.created_at)}
                      </small>
                    </div>
                    <p className="mb-0 small text-secondary mt-1 text-break">
                      {c.comment_text}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-body-secondary small mb-3">No replies yet. Start the conversation!</p>
          )}

          {user ? (
            <form onSubmit={handleCommentSubmit} noValidate>
              <div className="d-flex gap-2 align-items-start">
                <span className="vw-avatar vw-avatar-xs rounded-3 fw-bold align-items-center justify-content-center flex-shrink-0 mt-1 d-none d-sm-inline-flex" style={avatarStyle(user.display_name)}>
                  {getInitials(user.display_name)}
                </span>
                <div className="flex-grow-1" style={{ minWidth: 0 }}>
                  <input
                    type="text"
                    className={`form-control form-control-sm bg-body-tertiary vw-tap ${shownError ? 'is-invalid' : ''}`}
                    placeholder={`Reply as ${user.display_name.split(' ')[0]}...`}
                    maxLength={MAX_COMMENT}
                    value={commentText}
                    onChange={(e) => {
                      setCommentText(e.target.value);
                      setCommentError('');
                    }}
                    onBlur={() => setTouched(true)}
                    aria-label="Write a reply"
                    aria-invalid={Boolean(shownError)}
                  />
                  <div className="d-flex justify-content-between mt-1" style={{ fontSize: '0.72rem' }}>
                    <span className={shownError ? 'text-danger' : 'text-body-secondary'}>
                      {shownError || `At least ${MIN_COMMENT} characters`}
                    </span>
                    <span className={length > MAX_COMMENT - 20 ? 'text-warning-emphasis fw-semibold' : 'text-body-secondary'}>
                      {length}/{MAX_COMMENT}
                    </span>
                  </div>
                </div>
                <button
                  type="submit"
                  className="btn btn-primary btn-sm vw-tap px-3 flex-shrink-0"
                  disabled={isCommenting || Boolean(liveError)}
                >
                  {isCommenting ? (
                    <span className="spinner-border spinner-border-sm" aria-hidden="true"></span>
                  ) : (
                    'Reply'
                  )}
                </button>
              </div>
            </form>
          ) : (
            <div className="d-flex align-items-center gap-2 flex-wrap bg-body-tertiary border rounded-3 p-2 px-3 small text-body-secondary">
              <i className="bi bi-lock-fill"></i>
              <span className="flex-grow-1">Only signed-in members can reply.</span>
              <button
                type="button"
                className="btn btn-primary btn-sm vw-tap px-3"
                onClick={() => onRequireAuth('Sign in to reply to posts.')}
              >
                Sign in to reply
              </button>
            </div>
          )}
        </div>
      )}
    </article>
  );
}
