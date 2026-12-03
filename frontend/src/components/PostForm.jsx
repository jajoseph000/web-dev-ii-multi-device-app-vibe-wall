import React, { useState } from 'react';
import TagInput, { normaliseTag } from './TagInput';
import { avatarStyle, getInitials } from '../utils';

export const CATEGORIES = [
  { value: 'General', label: 'General', icon: 'bi-chat-dots' },
  { value: 'Coding', label: 'Coding', icon: 'bi-code-slash' },
  { value: 'CampusLife', label: 'Campus Life', icon: 'bi-mortarboard' },
  { value: 'Design', label: 'Design', icon: 'bi-palette' },
  { value: 'Motivation', label: 'Motivation', icon: 'bi-lightning-charge' }
];

const MAX_CHARS = 250;
const MAX_TITLE = 100;

// The status composer shown inside the "What's on your mind?" (New Post) modal
export default function PostForm({ user, onCreatePost }) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('General');
  const [tags, setTags] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const remaining = MAX_CHARS - content.length;
  const selected = CATEGORIES.find((c) => c.value === category);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim()) {
      setFormError('Please write something before posting.');
      return;
    }

    setFormError('');
    setIsSubmitting(true);
    try {
      const created = await onCreatePost({
        title: title.trim(),
        content: content.trim(),
        mood_tag: category,
        tags: tags.map(normaliseTag)
      });
      if (created) {
        setTitle('');
        setContent('');
        setCategory('General');
        setTags([]);
      }
    } catch (err) {
      setFormError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <div className="d-flex align-items-center justify-content-between gap-2 mb-3">
        <div className="d-flex align-items-center gap-2" style={{ minWidth: 0 }}>
          <span className="vw-avatar vw-avatar-sm rounded-3 fw-bold d-inline-flex align-items-center justify-content-center flex-shrink-0" style={avatarStyle(user.display_name)}>
            {getInitials(user.display_name)}
          </span>
          <div style={{ minWidth: 0 }}>
            <h2 className="h6 fw-bold mb-0 text-truncate">{user.display_name}</h2>
            <small className="text-body-secondary">Posting as @{user.username}</small>
          </div>
        </div>
        <span className={`badge rounded-pill ${remaining < 30 ? 'text-bg-warning' : 'text-bg-light border text-body-secondary'}`}>
          {remaining} left
        </span>
      </div>

      {formError && (
        <div className="alert alert-danger py-2 px-3 small rounded-3 mb-3 d-flex align-items-center gap-2" role="alert">
          <i className="bi bi-exclamation-triangle-fill"></i>
          <span>{formError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <div className="mb-3">
          <div className="d-flex justify-content-between align-items-baseline mb-1">
            <label htmlFor="postTitle" className="form-label small fw-semibold text-body-secondary mb-0">
              Title <span className="fw-normal">(optional)</span>
            </label>
            {title.length > 0 && (
              <small className="text-body-secondary" style={{ fontSize: '0.72rem' }}>
                {title.length}/{MAX_TITLE}
              </small>
            )}
          </div>
          <input
            id="postTitle"
            type="text"
            data-autofocus
            className="form-control fw-semibold vw-tap"
            maxLength={MAX_TITLE}
            placeholder="Give your post a headline"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>

        <div className="mb-3">
          <label htmlFor="statusContent" className="form-label small fw-semibold text-body-secondary mb-1">
            What&apos;s on your mind?
          </label>
          <textarea
            id="statusContent"
            className="form-control"
            rows={4}
            maxLength={MAX_CHARS}
            placeholder="Share a quick thought, coding update, or shoutout..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            style={{ resize: 'none' }}
          ></textarea>
        </div>

        <div className="row g-3 mb-3">
          <div className="col-12 col-sm-12">
            <label htmlFor="postCategory" className="form-label small fw-semibold text-body-secondary mb-1">
              Category
            </label>
            <div className="input-group">
              <span className="input-group-text bg-body-tertiary text-body-secondary">
                <i className={`bi ${selected.icon}`}></i>
              </span>
              <select
                id="postCategory"
                className="form-select"
                style={{ minHeight: '44px' }}
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="col-12 col-sm-12">
            <label htmlFor="postTags" className="form-label small fw-semibold text-body-secondary mb-1">
              Tags <span className="fw-normal">(optional)</span>
            </label>
            <TagInput id="postTags" tags={tags} onChange={setTags} />
          </div>
        </div>

        <button
          type="submit"
          className="btn btn-primary vw-tap py-2 w-100 d-flex align-items-center justify-content-center gap-2"
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <span className="spinner-border spinner-border-sm" aria-hidden="true"></span>
          ) : (
            <i className="bi bi-send-fill"></i>
          )}
          <span>{isSubmitting ? 'Posting...' : 'Post to VibeWall'}</span>
        </button>
      </form>
    </>
  );
}
