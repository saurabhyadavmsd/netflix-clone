/* Thin TMDB client with an in-memory cache.
 * The API key stays on the server; the browser only talks to /api/tmdb.
 * Set TMDB_READ_TOKEN (v4 "API Read Access Token") or TMDB_API_KEY (v3 key).
 */
const BASE = 'https://api.themoviedb.org/3';
const TTL_MS = 10 * 60 * 1000;
const cache = new Map();

class TmdbError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

async function tmdb(path, params = {}, fetchImpl = globalThis.fetch) {
  const token = process.env.TMDB_READ_TOKEN;
  const key = process.env.TMDB_API_KEY;
  if (!token && !key) throw new TmdbError(503, 'TMDB is not configured: set TMDB_READ_TOKEN or TMDB_API_KEY');

  const query = new URLSearchParams({ language: 'en-US', ...params });
  if (!token) query.set('api_key', key);
  const url = `${BASE}${path}?${query}`;

  const hit = cache.get(url);
  if (hit && hit.expires > Date.now()) return hit.data;

  const res = await fetchImpl(url, { headers: token ? { Authorization: `Bearer ${token}` } : {} });
  if (!res.ok) throw new TmdbError(res.status === 404 ? 404 : 502, `TMDB request failed (${res.status})`);
  const data = await res.json();
  cache.set(url, { data, expires: Date.now() + TTL_MS });
  if (cache.size > 500) cache.delete(cache.keys().next().value);
  return data;
}

/** Pick the best YouTube trailer from a TMDB videos list. */
function pickTrailer(videos = []) {
  const yt = videos.filter((v) => v.site === 'YouTube');
  const rank = (v) => (v.type === 'Trailer' ? 0 : v.type === 'Teaser' ? 1 : 2) - (v.official ? 0.5 : 0);
  const best = yt.sort((a, b) => rank(a) - rank(b))[0];
  return best ? { key: best.key, name: best.name, url: `https://www.youtube.com/watch?v=${best.key}` } : null;
}

module.exports = { tmdb, pickTrailer, TmdbError, _cache: cache };
