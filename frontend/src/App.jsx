import React, { useCallback, useEffect, useState } from 'react';
import Navbar from './components/Navbar';
import PostForm from './components/PostForm';
import FilterBar from './components/FilterBar';
import PostCard from './components/PostCard';
import ComposeCard from './components/ComposeCard';
import Modal from './components/Modal';
import AuthModal from './components/AuthModal';
import ConfirmModal from './components/ConfirmModal';
import ProfileModal from './components/ProfileModal';
import Toasts from './components/Toasts';
import { request, getToken, setToken, clearToken } from './api';

export default function App() {
  // ---------- Auth ----------
  const [token, setTokenState] = useState(getToken);
  const [user, setUser] = useState(null);

  // ---------- Feed ----------
  const [posts, setPosts] = useState([]);
  const [loadedKey, setLoadedKey] = useState(null);
  const [error, setError] = useState('');
  const [selectedTag, setSelectedTag] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [sortBy, setSortBy] = useState('latest');
  const [hashtag, setHashtag] = useState('');
  const [reloadCount, setReloadCount] = useState(0);

  // ---------- Modals & toasts ----------
  const [authModal, setAuthModal] = useState({ open: false, mode: 'login', notice: '' });
  const [composeOpen, setComposeOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [postToDelete, setPostToDelete] = useState(null);
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((list) => [...list, { id, message, type }]);
    setTimeout(() => setToasts((list) => list.filter((t) => t.id !== id)), 3500);
  }, []);
  const dismissToast = (id) => setToasts((list) => list.filter((t) => t.id !== id));

  const openAuth = useCallback((mode = 'login', notice = '') => {
    setAuthModal({ open: true, mode, notice });
  }, []);
  const closeAuth = useCallback(() => setAuthModal((m) => ({ ...m, open: false, notice: '' })), []);
  const closeCompose = useCallback(() => setComposeOpen(false), []);
  const closeProfile = useCallback(() => setProfileOpen(false), []);
  const closeConfirm = useCallback(() => setPostToDelete(null), []);

  const saveSession = ({ token: newToken, user: newUser }) => {
    setToken(newToken);
    setTokenState(newToken);
    setUser(newUser);
  };

  const logout = useCallback(

    (message = 'You have been logged out.') => {
      clearToken();
      setTokenState(null);
      setUser(null);
      setProfileOpen(false);
      setComposeOpen(false);
      showToast(message);
    },
    [showToast]
  );

  // Restore the session from a saved token on page load
  useEffect(() => {
    if (!token) return undefined;
    let cancelled = false;
    request('/auth/me')
      .then((data) => {
        if (!cancelled) setUser(data.user);
      })
      .catch((err) => {
        if (cancelled || err.status !== 401) return;
        clearToken();
        setTokenState(null);
        setUser(null);
      });
    return () => {
      cancelled = true;
    };
  }, [token]);

  // Debounce the search box so the API isn't called on every keystroke
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchQuery.trim()), 350);
    return () => clearTimeout(t);
  }, [searchQuery]);

  // Build the query string, e.g. "tag=Coding&search=bug&sort=popular"
  const params = new URLSearchParams();
  if (selectedTag !== 'All') params.append('tag', selectedTag);
  if (hashtag) params.append('hashtag', hashtag);
  if (debouncedSearch) params.append('search', debouncedSearch);
  params.append('sort', sortBy);
  const query = params.toString();
  const feedKey = `${query}|${token || ''}|${reloadCount}`;
  const isLoading = loadedKey !== feedKey;

  // Load the feed whenever filters change or the user signs in/out
  useEffect(() => {
    let cancelled = false;
    request(`/posts?${query}`)
      .then((data) => {
        if (cancelled) return;
        setPosts(data);
        setError('');
      })
      .catch((err) => {
        if (cancelled) return;
        setPosts([]);
        setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoadedKey(`${query}|${token || ''}|${reloadCount}`);
      });
    return () => {
      cancelled = true;
    };
  }, [query, token, reloadCount]);

  // A 401 means the login expired: sign out and ask to sign in again
  const handleAuthError = (err) => {
    if (err.status !== 401) return false;
    logout('Your session expired. Please sign in again.');
    openAuth('login', 'Your session expired. Please sign in again.');
    return true;
  };

  // ---------- Auth actions ----------
  const handleLogin = async (credentials) => {
    const data = await request('/auth/login', { method: 'POST', body: JSON.stringify(credentials) });
    saveSession(data);
    closeAuth();
    showToast(`Welcome back, ${data.user.display_name.split(' ')[0]}!`);
  };

  const handleRegister = async (details) => {
    const data = await request('/auth/register', { method: 'POST', body: JSON.stringify(details) });
    saveSession(data);
    closeAuth();
    showToast(`Account created. Welcome, ${data.user.display_name.split(' ')[0]}!`);
  };

  const openCompose = () => {
    if (!user) {
      openAuth('login', 'Sign in to share a status update.');
      return;
    }
    setComposeOpen(true);
  };

  // ---------- Post actions ----------
  const matchesFilters = (post) => {
    const tagOk =
      (selectedTag === 'All' || post.mood_tag === selectedTag) &&
      (!hashtag || (post.tags || []).includes(hashtag));
    const q = debouncedSearch.toLowerCase();
    const searchOk =
      !q ||
      (post.title || '').toLowerCase().includes(q) ||
      (post.tags || []).some((t) => t.includes(q.replace(/^#+/, ''))) ||
      post.content.toLowerCase().includes(q) ||
      post.author_name.toLowerCase().includes(q);
    return tagOk && searchOk;
  };

  const handleCreatePost = async (newPostData) => {
    try {
      const created = await request('/posts', { method: 'POST', body: JSON.stringify(newPostData) });
      if (matchesFilters(created)) {
        setPosts((prev) => [created, ...prev]);
      }
      setComposeOpen(false);
      showToast('Your status is live!');
      return created;
    } catch (err) {
      if (handleAuthError(err)) return null;
      throw err;
    }
  };

  const handleLikePost = async (postId) => {
    const before = posts.find((p) => p.id === postId);
    if (!before) return;

    // Optimistic like/unlike, rolled back if the request fails
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? { ...p, liked_by_me: !p.liked_by_me, likes: p.likes + (p.liked_by_me ? -1 : 1) }
          : p
      )
    );
    try {
      const { likes, liked } = await request(`/posts/${postId}/like`, { method: 'PATCH' });
      setPosts((prev) => prev.map((p) => (p.id === postId ? { ...p, likes, liked_by_me: liked } : p)));
    } catch (err) {
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId ? { ...p, likes: before.likes, liked_by_me: before.liked_by_me } : p
        )
      );
      if (!handleAuthError(err)) showToast(`Could not like post: ${err.message}`, 'error');
    }
  };

  const handleAddComment = async (postId, commentData) => {
    try {
      const created = await request(`/posts/${postId}/comments`, {
        method: 'POST',
        body: JSON.stringify(commentData)
      });
      setPosts((prev) =>
        prev.map((p) => (p.id === postId ? { ...p, comments: [...(p.comments || []), created] } : p))
      );
      return created;
    } catch (err) {
      if (handleAuthError(err)) return null;
      throw err;
    }
  };

  const confirmDeletePost = async () => {
    if (!postToDelete) return;
    try {
      await request(`/posts/${postToDelete.id}`, { method: 'DELETE' });
      setPosts((prev) => prev.filter((p) => p.id !== postToDelete.id));
      showToast('Post deleted.');
    } catch (err) {
      if (!handleAuthError(err)) showToast(`Could not delete post: ${err.message}`, 'error');
    } finally {
      setPostToDelete(null);
    }
  };

  return (
    <div className="min-vh-100 d-flex flex-column">
      <header className="sticky-top shadow-sm">
        <Navbar
          totalPosts={posts.length}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          user={user}
          onOpenAuth={openAuth}
          onOpenCompose={openCompose}
          onOpenProfile={() => setProfileOpen(true)}
          onLogout={() => logout()}
        />
        <FilterBar
          selectedTag={selectedTag}
          onSelectTag={setSelectedTag}
          hashtag={hashtag}
          onClearHashtag={() => setHashtag('')}
          sortBy={sortBy}
          onSortChange={setSortBy}
        />
      </header>

      <main className="container py-4 flex-grow-1">
        <div className="row justify-content-center">
          <section className="col-12 col-lg-8 col-xl-7">
            {error && (
              <div
                className="alert alert-warning d-flex align-items-center justify-content-between rounded-4 py-2 px-3 mb-3 small"
                role="alert"
              >
                <div>
                  <i className="bi bi-exclamation-triangle-fill me-2"></i>
                  {error}
                </div>
                <button
                  type="button"
                  className="btn btn-sm btn-outline-dark rounded-pill ms-2 flex-shrink-0"
                  onClick={() => setReloadCount((n) => n + 1)}
                >
                  Retry
                </button>
              </div>
            )}

            <ComposeCard user={user} onOpenCompose={openCompose} onOpenAuth={openAuth} />

            {isLoading ? (
              <div className="card border shadow-sm rounded-4 p-5 text-center">
                <div className="spinner-border text-primary mb-2" role="status">
                  <span className="visually-hidden">Loading...</span>
                </div>
                <p className="text-body-secondary mb-0 small">Loading VibeWall feed...</p>
              </div>
            ) : posts?.length === 0 ? (
              <div className="card border shadow-sm rounded-4 p-5 text-center">
                <i className="bi bi-chat-square-dots fs-1 text-body-secondary d-block mb-2"></i>
                <h3 className="h6 fw-bold">No matching vibes found</h3>
                <p className="text-body-secondary small mb-3">
                  Try clearing your search filter or post the first status update!
                </p>
                <div className="d-flex gap-2 justify-content-center flex-wrap">
                  <button
                    type="button"
                    className="btn btn-outline-primary btn-sm rounded-pill px-3"
                    onClick={() => {
                      setSelectedTag('All');
                      setHashtag('');
                      setSearchQuery('');
                    }}
                  >
                    Reset Filters
                  </button>
                  <button type="button" className="btn btn-primary btn-sm rounded-pill px-3" onClick={openCompose}>
                    Write a post
                  </button>
                </div>
              </div>
            ) : (
              posts?.map((post) => (
                <PostCard
                  key={post.id}
                  post={post}
                  user={user}
                  onLike={handleLikePost}
                  onAddComment={handleAddComment}
                  onDelete={setPostToDelete}
                  onRequireAuth={(notice) => openAuth('login', notice)}
                  onTagClick={(tag) => {
                    setHashtag(tag);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                />
              ))
            )}
          </section>
        </div>
      </main>

      {/* ---------- Modals ---------- */}
      <AuthModal
        open={authModal.open}
        mode={authModal.mode}
        notice={authModal.notice}
        onModeChange={(mode) => setAuthModal((m) => ({ ...m, mode, notice: '' }))}
        onClose={closeAuth}
        onLogin={handleLogin}
        onRegister={handleRegister}
      />

      <Modal
        open={composeOpen && Boolean(user)}
        onClose={closeCompose}
        icon="bi-pencil-square"
        title="New status update"
        subtitle="Share what's on your mind with the community."
      >
        {user && <PostForm user={user} onCreatePost={handleCreatePost} variant="bare" />}
      </Modal>

      <ProfileModal open={profileOpen} user={user} onClose={closeProfile} onLogout={() => logout()} />

      <ConfirmModal
        open={Boolean(postToDelete)}
        title="Delete this post?"
        message="It will be removed from the wall along with all of its replies. This can't be undone."
        confirmLabel="Delete post"
        onConfirm={confirmDeletePost}
        onClose={closeConfirm}
      />

      <Toasts toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
