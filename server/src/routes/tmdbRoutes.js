const express = require('express');
const { tmdb, pickTrailer } = require('../tmdb');

const router = express.Router();
const TYPES = new Set(['movie', 'tv']);
const LISTS = {
  movie: ['popular', 'top_rated', 'now_playing', 'upcoming'],
  tv: ['popular', 'top_rated', 'on_the_air', 'airing_today'],
};

const wrap = (fn) => (req, res, next) => fn(req, res).catch(next);
const page = (req) => String(Math.min(Math.max(Number(req.query.page) || 1, 1), 500));

// GET /api/tmdb/trending?window=week
router.get('/trending', wrap(async (req, res) => {
  const window = req.query.window === 'day' ? 'day' : 'week';
  res.json(await tmdb(`/trending/all/${window}`, { page: page(req) }));
}));

// GET /api/tmdb/search?q=&page=
router.get('/search', wrap(async (req, res) => {
  const q = (req.query.q || '').trim();
  if (!q) return res.json({ results: [], page: 1, total_pages: 0 });
  const data = await tmdb('/search/multi', { query: q, page: page(req), include_adult: 'false' });
  data.results = data.results.filter((r) => TYPES.has(r.media_type));
  return res.json(data);
}));

// GET /api/tmdb/genres/:type
router.get('/genres/:type', wrap(async (req, res) => {
  if (!TYPES.has(req.params.type)) return res.status(404).json({ error: 'Unknown media type' });
  return res.json(await tmdb(`/genre/${req.params.type}/list`));
}));

// GET /api/tmdb/discover/:type?genre=
router.get('/discover/:type', wrap(async (req, res) => {
  if (!TYPES.has(req.params.type)) return res.status(404).json({ error: 'Unknown media type' });
  const params = { page: page(req), sort_by: 'popularity.desc' };
  if (/^\d+$/.test(req.query.genre || '')) params.with_genres = req.query.genre;
  return res.json(await tmdb(`/discover/${req.params.type}`, params));
}));

// GET /api/tmdb/:type/list/:list   e.g. /movie/list/top_rated
router.get('/:type/list/:list', wrap(async (req, res) => {
  const { type, list } = req.params;
  if (!TYPES.has(type) || !LISTS[type].includes(list)) return res.status(404).json({ error: 'Unknown list' });
  return res.json(await tmdb(`/${type}/${list}`, { page: page(req) }));
}));

// GET /api/tmdb/:type/:id   details + trailer + cast + similar titles
router.get('/:type/:id', wrap(async (req, res) => {
  const { type, id } = req.params;
  if (!TYPES.has(type) || !/^\d+$/.test(id)) return res.status(404).json({ error: 'Not found' });
  const data = await tmdb(`/${type}/${id}`, { append_to_response: 'videos,credits,similar' });
  return res.json({
    ...data,
    media_type: type,
    trailer: pickTrailer(data.videos?.results),
    cast: (data.credits?.cast || []).slice(0, 12),
    similar: (data.similar?.results || []).slice(0, 12),
    videos: undefined,
    credits: undefined,
  });
}));

module.exports = router;
