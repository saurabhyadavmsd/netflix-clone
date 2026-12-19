require('dotenv').config();
const mongoose = require('mongoose');
const { createApp } = require('./app');

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/netflix_clone';

if (!process.env.TMDB_READ_TOKEN && !process.env.TMDB_API_KEY) {
  console.warn('Warning: TMDB_READ_TOKEN / TMDB_API_KEY is not set, so movie data will not load.');
}

mongoose
  .connect(MONGO_URI)
  .then(() => createApp().listen(PORT, () => console.log(`Netflix clone API on http://localhost:${PORT}`)))
  .catch((err) => {
    console.error('Could not connect to MongoDB:', err.message);
    process.exit(1);
  });
