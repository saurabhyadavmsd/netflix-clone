const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/auth');
const tmdbRoutes = require('./routes/tmdbRoutes');
const libraryRoutes = require('./routes/library');

function createApp() {
  const app = express();
  app.use(cors({ origin: process.env.CLIENT_ORIGIN || true }));
  app.use(express.json({ limit: '50kb' }));

  app.get('/api/health', (req, res) => res.json({ status: 'ok', tmdb: Boolean(process.env.TMDB_READ_TOKEN || process.env.TMDB_API_KEY) }));
  app.use('/api/auth', authRoutes);
  app.use('/api/tmdb', tmdbRoutes);
  app.use('/api', libraryRoutes);

  app.use((req, res) => res.status(404).json({ error: 'Not found' }));
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    if (err.status) return res.status(err.status).json({ error: err.message });
    if (err.name === 'ValidationError') return res.status(400).json({ error: err.message });
    console.error(err);
    return res.status(500).json({ error: 'Something went wrong' });
  });
  return app;
}

module.exports = { createApp };
