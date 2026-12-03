import React, { useState } from 'react';
import Modal from './Modal';

const EMPTY = { display_name: '', username: '', email: '', login: '', password: '', confirm: '' };

export default function AuthModal({ open, mode, notice, onModeChange, onClose, onLogin, onRegister }) {
  const [form, setForm] = useState(EMPTY);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const isLogin = mode === 'login';
  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const switchMode = (next) => {
    setError('');
    onModeChange(next);
  };

  const close = () => {
    setForm(EMPTY);
    setError('');
    setShowPassword(false);
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (isLogin) {
      if (!form.login.trim() || !form.password) {
        setError('Enter your email/username and password.');
        return;
      }
    } else {
      if (!form.display_name.trim() || !form.username.trim() || !form.email.trim()) {
        setError('Please fill in every field.');
        return;
      }
      if (!/^[a-zA-Z0-9_]{3,30}$/.test(form.username.trim())) {
        setError('Username must be 3-30 letters, numbers or underscores.');
        return;
      }
      if (form.password.length < 6) {
        setError('Password must be at least 6 characters.');
        return;
      }
      if (form.password !== form.confirm) {
        setError('Passwords do not match.');
        return;
      }
    }

    setBusy(true);
    try {
      if (isLogin) {
        await onLogin({ login: form.login.trim(), password: form.password });
      } else {
        await onRegister({
          display_name: form.display_name.trim(),
          username: form.username.trim(),
          email: form.email.trim(),
          password: form.password
        });
      }
      setForm(EMPTY);
      setShowPassword(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={close}
      size="sm"
      icon={isLogin ? 'bi-box-arrow-in-right' : 'bi-person-plus-fill'}
      title={isLogin ? 'Welcome back' : 'Create your account'}
      subtitle={isLogin ? 'Sign in to post, like and reply.' : 'Join the VibeWall community.'}
    >
      <ul className="nav nav-pills nav-fill bg-body-tertiary border rounded-3 p-1 mb-3" role="tablist">
        <li className="nav-item">
          <button type="button" role="tab" aria-selected={isLogin} className={`nav-link fw-bold vw-tap rounded-3 w-100 ${isLogin ? 'active' : ''}`} onClick={() => switchMode('login')}>
            Sign in
          </button>
        </li>
        <li className="nav-item">
          <button type="button" role="tab" aria-selected={!isLogin} className={`nav-link fw-bold vw-tap rounded-3 w-100 ${!isLogin ? 'active' : ''}`} onClick={() => switchMode('register')}>
            Register
          </button>
        </li>
      </ul>

      {notice && !error && (
        <div className="alert alert-primary py-2 px-3 small rounded-3 mb-3 d-flex align-items-center gap-2">
          <i className="bi bi-info-circle-fill"></i>
          <span>{notice}</span>
        </div>
      )}
      {error && (
        <div className="alert alert-danger py-2 px-3 small rounded-3 mb-3 d-flex align-items-center gap-2" role="alert">
          <i className="bi bi-exclamation-triangle-fill"></i>
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        {isLogin ? (
          <div className="mb-3">
            <label htmlFor="auth-login" className="form-label small fw-semibold text-body-secondary mb-1">
              Email or username
            </label>
            <div className="input-group">
              <span className="input-group-text bg-body-tertiary text-body-secondary">
                <i className="bi bi-person"></i>
              </span>
              <input id="auth-login" data-autofocus className="form-control vw-tap" autoComplete="username" placeholder="you@example.com" value={form.login} onChange={update('login')} />
            </div>
          </div>
        ) : (
          <>
            <div className="mb-3">
              <label htmlFor="auth-name" className="form-label small fw-semibold text-body-secondary mb-1">
                Full name
              </label>
              <div className="input-group">
                <span className="input-group-text bg-body-tertiary text-body-secondary">
                  <i className="bi bi-person"></i>
                </span>
                <input id="auth-name" data-autofocus className="form-control vw-tap" autoComplete="name" maxLength={60} placeholder="e.g. Ali Raza" value={form.display_name} onChange={update('display_name')} />
              </div>
            </div>
            <div className="row g-2 mb-3">
              <div className="col-12 col-sm-6">
                <label htmlFor="auth-username" className="form-label small fw-semibold text-body-secondary mb-1">
                  Username
                </label>
                <div className="input-group">
                  <span className="input-group-text bg-body-tertiary text-body-secondary">
                    <i className="bi bi-at"></i>
                  </span>
                  <input id="auth-username" className="form-control vw-tap" autoComplete="username" maxLength={30} placeholder="ali_raza" value={form.username} onChange={update('username')} />
                </div>
              </div>
              <div className="col-12 col-sm-6">
                <label htmlFor="auth-email" className="form-label small fw-semibold text-body-secondary mb-1">
                  Email
                </label>
                <div className="input-group">
                  <span className="input-group-text bg-body-tertiary text-body-secondary">
                    <i className="bi bi-envelope"></i>
                  </span>
                  <input id="auth-email" type="email" className="form-control vw-tap" autoComplete="email" maxLength={120} placeholder="you@example.com" value={form.email} onChange={update('email')} />
                </div>
              </div>
            </div>
          </>
        )}

        <div className="mb-3">
          <label htmlFor="auth-password" className="form-label small fw-semibold text-body-secondary mb-1">
            Password
          </label>
          <div className="input-group">
            <span className="input-group-text bg-body-tertiary text-body-secondary">
              <i className="bi bi-lock"></i>
            </span>
            <input
              id="auth-password"
              type={showPassword ? 'text' : 'password'}
              className="form-control"
              autoComplete={isLogin ? 'current-password' : 'new-password'}
              placeholder={isLogin ? 'Your password' : 'At least 6 characters'}
              value={form.password}
              onChange={update('password')}
            />
            <button type="button" className="btn btn-light border text-body-secondary" onClick={() => setShowPassword((s) => !s)} aria-label={showPassword ? 'Hide password' : 'Show password'}>
              <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`}></i>
            </button>
          </div>
        </div>

        {!isLogin && (
          <div className="mb-3">
            <label htmlFor="auth-confirm" className="form-label small fw-semibold text-body-secondary mb-1">
              Confirm password
            </label>
            <div className="input-group">
              <span className="input-group-text bg-body-tertiary text-body-secondary">
                <i className="bi bi-shield-lock"></i>
              </span>
              <input id="auth-confirm" type={showPassword ? 'text' : 'password'} className="form-control vw-tap" autoComplete="new-password" placeholder="Type it again" value={form.confirm} onChange={update('confirm')} />
            </div>
          </div>
        )}

        <button type="submit" className="btn btn-primary vw-tap py-2 w-100 d-flex align-items-center justify-content-center gap-2" disabled={busy}>
          {busy ? (
            <span className="spinner-border spinner-border-sm" aria-hidden="true"></span>
          ) : (
            <i className={`bi ${isLogin ? 'bi-box-arrow-in-right' : 'bi-person-check'}`}></i>
          )}
          <span>{isLogin ? 'Sign in' : 'Create account'}</span>
        </button>
      </form>

      <p className="text-center small text-body-secondary mt-3 mb-0">
        {isLogin ? "Don't have an account? " : 'Already have an account? '}
        <button type="button" className="btn btn-link fw-bold p-0 align-baseline text-decoration-none" onClick={() => switchMode(isLogin ? 'register' : 'login')}>
          {isLogin ? 'Register now' : 'Sign in'}
        </button>
      </p>
    </Modal>
  );
}
