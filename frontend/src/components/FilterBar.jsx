import React from 'react';

const CATEGORIES = [
  { id: 'All', label: 'All Vibes', icon: 'bi-grid' },
  { id: 'General', label: 'General', icon: 'bi-chat-dots' },
  { id: 'Coding', label: 'Coding', icon: 'bi-code-slash' },
  { id: 'CampusLife', label: 'Campus Life', icon: 'bi-mortarboard' },
  { id: 'Design', label: 'Design', icon: 'bi-palette' },
  { id: 'Motivation', label: 'Motivation', icon: 'bi-lightning-charge' }
];

// Category pills + active #tag + sort, shown as a strip under the navbar
export default function FilterBar({ selectedTag, onSelectTag, hashtag, onClearHashtag, sortBy, onSortChange }) {
  return (
    <div className="vw-glass border-bottom py-2">
      <div className="container d-flex align-items-center gap-2">
        <div className="vw-filter-row d-flex flex-nowrap gap-2 flex-grow-1" role="group" aria-label="Filter by category">
          {hashtag && (
            <button
              type="button"
              className="btn btn-sm btn-outline-primary rounded-pill fw-semibold text-nowrap px-3 d-inline-flex align-items-center gap-1"
              onClick={onClearHashtag}
              title="Clear tag filter"
            >
              <i className="bi bi-hash"></i>
              <span>{hashtag}</span>
              <i className="bi bi-x-lg ms-1" style={{ fontSize: '0.7rem' }}></i>
            </button>
          )}
          {CATEGORIES.map((c) => {
            const active = selectedTag === c.id;
            return (
              <button
                key={c.id}
                type="button"
                className={`btn btn-sm rounded-pill fw-semibold text-nowrap px-3 d-inline-flex align-items-center gap-1 ${
                  active ? 'btn-primary shadow-sm' : 'btn-light border text-body-secondary'
                }`}
                aria-pressed={active}
                onClick={() => onSelectTag(c.id)}
              >
                <i className={`bi ${c.icon}`}></i>
                <span>{c.label}</span>
              </button>
            );
          })}
        </div>

        <div className="input-group input-group-sm flex-nowrap w-auto flex-shrink-0">
          <span className="input-group-text bg-body-tertiary rounded-start-pill text-body-secondary">
            <i className="bi bi-sort-down"></i>
          </span>
          <select
            aria-label="Sort posts"
            className="form-select bg-body-tertiary rounded-end-pill fw-semibold"
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value)}
          >
            <option value="latest">Newest</option>
            <option value="popular">Most Liked</option>
          </select>
        </div>
      </div>
    </div>
  );
}
