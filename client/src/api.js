const BASE = import.meta.env.VITE_API_URL || '/api';
export const IMG = 'https://image.tmdb.org/t/p';

export async function api(path, { method = 'GET', body } = {}) {
  const token = localStorage.getItem('token');
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: {
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

export const titleOf = (m) => m.title || m.name || 'Untitled';
export const yearOf = (m) => (m.release_date || m.first_air_date || '').slice(0, 4);
export const typeOf = (m, fallback = 'movie') => m.media_type || m.mediaType || fallback;
