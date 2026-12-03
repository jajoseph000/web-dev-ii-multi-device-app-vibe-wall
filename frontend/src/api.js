// Small fetch wrapper used by the whole app. It adds the login token
// to every request and turns API errors into readable messages.
// The Vite dev server proxies '/api' to http://localhost:5000 (see vite.config.js).
const API_BASE = import.meta.env.VITE_API_URL || '/api';
const TOKEN_KEY = 'vibewall_token';

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token) => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

export async function request(path, options = {}) {
  const token = getToken();
  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers
      }
    });
  } catch {
    throw new ApiError('Cannot reach the server. Is the backend running on port 5000?', 0);
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const fallback =
      res.status >= 500 ? 'Cannot reach the server. Is the backend running on port 5000?' : `Request failed (${res.status})`;
    throw new ApiError(data?.error || fallback, res.status);
  }
  return data;
}
