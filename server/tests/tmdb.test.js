/* TMDB proxy tests: fetch is mocked, so no network or database is needed. */
const request = require('supertest');
const { createApp } = require('../src/app');
const { pickTrailer, _cache } = require('../src/tmdb');

const app = createApp();

beforeEach(() => {
  _cache.clear();
  process.env.TMDB_API_KEY = 'test-key';
  global.fetch = jest.fn(async (url) => {
    const u = new URL(url);
    if (u.pathname === '/3/movie/550') {
      return {
        ok: true,
        json: async () => ({
          id: 550,
          title: 'Fight Club',
          videos: { results: [{ site: 'YouTube', type: 'Teaser', key: 'tease' }, { site: 'YouTube', type: 'Trailer', key: 'trail', official: true }] },
          credits: { cast: [{ name: 'Edward Norton' }] },
          similar: { results: [] },
        }),
      };
    }
    if (u.pathname === '/3/search/multi') {
      return { ok: true, json: async () => ({ results: [{ media_type: 'movie', id: 1 }, { media_type: 'person', id: 2 }] }) };
    }
    return { ok: false, status: 404, json: async () => ({}) };
  });
});

test('details include the best trailer and cast, and are cached', async () => {
  const res = await request(app).get('/api/tmdb/movie/550');
  expect(res.status).toBe(200);
  expect(res.body.trailer.key).toBe('trail');
  expect(res.body.cast[0].name).toBe('Edward Norton');
  await request(app).get('/api/tmdb/movie/550');
  expect(global.fetch).toHaveBeenCalledTimes(1);
  expect(global.fetch.mock.calls[0][0]).toContain('api_key=test-key');
});

test('search drops people and keeps movies and shows', async () => {
  const res = await request(app).get('/api/tmdb/search?q=fight');
  expect(res.body.results).toEqual([{ media_type: 'movie', id: 1 }]);
});

test('invalid media types and ids are rejected without calling TMDB', async () => {
  expect((await request(app).get('/api/tmdb/person/1')).status).toBe(404);
  expect((await request(app).get('/api/tmdb/movie/abc')).status).toBe(404);
  expect(global.fetch).not.toHaveBeenCalled();
});

test('a missing key gives a clear 503', async () => {
  delete process.env.TMDB_API_KEY;
  const res = await request(app).get('/api/tmdb/trending');
  expect(res.status).toBe(503);
});

test('favourites and reviews need login', async () => {
  expect((await request(app).get('/api/favourites')).status).toBe(401);
  expect((await request(app).put('/api/reviews/movie/550').send({ rating: 8 })).status).toBe(401);
});

test('pickTrailer prefers official trailers on YouTube', () => {
  expect(pickTrailer([{ site: 'Vimeo', type: 'Trailer', key: 'v' }])).toBeNull();
  expect(pickTrailer([{ site: 'YouTube', type: 'Clip', key: 'c' }, { site: 'YouTube', type: 'Trailer', key: 't' }]).key).toBe('t');
});
