import React, { useState } from 'react';

export const MAX_TAGS = 5;
const TAG_RE = /^[a-z0-9_-]{2,20}$/;

// Turns "#React" into "react". Returns '' for empty input.
export function normaliseTag(raw) {
  return raw.trim().replace(/^#+/, '').toLowerCase();
}

// Chip-style tags input: type a tag and press Enter, comma or space to add it.
// Backspace on an empty field removes the last tag.
export default function TagInput({ id, tags, onChange }) {
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');

  const addTag = (raw) => {
    const tag = normaliseTag(raw);
    if (!tag) return true;
    if (!TAG_RE.test(tag)) {
      setError('Tags use 2-20 letters, numbers, - or _ (no spaces).');
      return false;
    }
    if (tags.includes(tag)) {
      setError(`#${tag} is already added.`);
      return false;
    }
    if (tags.length >= MAX_TAGS) {
      setError(`You can add up to ${MAX_TAGS} tags.`);
      return false;
    }
    onChange([...tags, tag]);
    setError('');
    return true;
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',' || e.key === ' ') {
      e.preventDefault();
      if (addTag(draft)) setDraft('');
    } else if (e.key === 'Backspace' && !draft && tags.length) {
      onChange(tags.slice(0, -1));
      setError('');
    }
  };

  // Pasting "react, exam ui" adds every tag at once
  const handlePaste = (e) => {
    const text = e.clipboardData.getData('text');
    if (!/[\s,]/.test(text)) return;
    e.preventDefault();
    let next = [...tags];
    for (const part of text.split(/[\s,]+/)) {
      const tag = normaliseTag(part);
      if (tag && TAG_RE.test(tag) && !next.includes(tag) && next.length < MAX_TAGS) next.push(tag);
    }
    onChange(next);
  };

  const removeTag = (tag) => {
    onChange(tags.filter((t) => t !== tag));
    setError('');
  };

  const full = tags.length >= MAX_TAGS;

  return (
    <div>
      <div
        className={`form-control vw-tag-input d-flex flex-wrap align-items-center gap-1 ${error ? 'is-invalid' : ''}`}
        onClick={() => document.getElementById(id)?.focus()}
      >
        <i className="bi bi-hash text-body-secondary"></i>
        {tags.map((tag) => (
          <span key={tag} className="badge rounded-pill bg-primary-subtle text-primary d-inline-flex align-items-center gap-1 py-1 ps-2 pe-1">
            #{tag}
            <button
              type="button"
              className="btn-close"
              style={{ fontSize: '0.5rem' }}
              onClick={() => removeTag(tag)}
              aria-label={`Remove tag ${tag}`}
            ></button>
          </span>
        ))}
        <input
          id={id}
          type="text"
          className="border-0 bg-transparent small py-1"
          value={draft}
          maxLength={21}
          disabled={full}
          placeholder={full ? 'Tag limit reached' : tags.length ? 'Add another...' : 'e.g. react, exam, help'}
          onChange={(e) => {
            setDraft(e.target.value);
            if (error) setError('');
          }}
          onKeyDown={handleKeyDown}
          onPaste={handlePaste}
          onBlur={() => {
            if (draft && addTag(draft)) setDraft('');
          }}
          aria-describedby={`${id}-help`}
        />
      </div>
      <div id={`${id}-help`} className={`small mt-1 ${error ? 'text-danger' : 'text-body-secondary'}`} style={{ fontSize: '0.75rem' }}>
        {error || `Press Enter or comma to add · ${tags.length}/${MAX_TAGS} tags`}
      </div>
    </div>
  );
}
