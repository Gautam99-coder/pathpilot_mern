
 // In production, VITE_API_URL points to the deployed backend.
// During local development, requests can use Vite's proxy.
const API_BASE_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

export function apiFetch(path, options = {}) {
  const url = path.startsWith('/api/')
    ? `${API_BASE_URL}${path}`
    : path;

  return fetch(url, options);
}
