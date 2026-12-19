const express = require('express');
const mongoose = require('mongoose');
const { User, Review, MEDIA_TYPES } = require('../models');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

function parseTitle(req, res) {
  const { mediaType } = req.params;
  const tmdbId = Number(req.params.tmdbId);
  if (!MEDIA_TYPES.includes(mediaType) || !Number.isInteger(tmdbId) || tmdbId <= 0) {
    res.status(400).json({ error: 'Invalid title' });
    return null;
  }
  return { mediaType, tmdbId };
}

// ----------------------------------------------------------------- favourites
router.get('/favourites', requireAuth, async (req, res) => {
  const user = await User.findById(req.user.id).lean();
  res.json((user?.favourites || []).sort((a, b) => b.addedAt - a.addedAt));
});

// PUT /api/favourites/:mediaType/:tmdbId  {title, posterPath}
router.put('/favourites/:mediaType/:tmdbId', requireAuth, async (req, res) => {
  const t = parseTitle(req, res);
  if (!t) return undefined;
  await User.updateOne(
    { _id: req.user.id, favourites: { $not: { $elemMatch: t } } },
    { $push: { favourites: { ...t, title: req.body.title, posterPath: req.body.posterPath } } }
  );
  return res.status(204).end();
});

router.delete('/favourites/:mediaType/:tmdbId', requireAuth, async (req, res) => {
  const t = parseTitle(req, res);
  if (!t) return undefined;
  await User.updateOne({ _id: req.user.id }, { $pull: { favourites: t } });
  return res.status(204).end();
});

// -------------------------------------------------------------------- reviews
// GET /api/reviews/:mediaType/:tmdbId  -> {average, count, reviews}
router.get('/reviews/:mediaType/:tmdbId', async (req, res) => {
  const t = parseTitle(req, res);
  if (!t) return undefined;
  const reviews = await Review.find(t).sort('-createdAt').limit(100).populate('user', 'name').lean();
  const average = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : null;
  return res.json({ average: average && Math.round(average * 10) / 10, count: reviews.length, reviews });
});

// PUT /api/reviews/:mediaType/:tmdbId  {rating, text}  (create or update your review)
router.put('/reviews/:mediaType/:tmdbId', requireAuth, async (req, res, next) => {
  try {
    const t = parseTitle(req, res);
    if (!t) return undefined;
    const rating = Number(req.body.rating);
    if (!Number.isInteger(rating) || rating < 1 || rating > 10) {
      return res.status(400).json({ error: 'Rating must be a whole number from 1 to 10' });
    }
    const review = await Review.findOneAndUpdate(
      { ...t, user: req.user.id },
      { rating, text: String(req.body.text || '').slice(0, 2000) },
      { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
    ).populate('user', 'name');
    return res.json(review);
  } catch (err) {
    return next(err);
  }
});

router.delete('/reviews/:id', requireAuth, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ error: 'Review not found' });
  const result = await Review.deleteOne({ _id: req.params.id, user: req.user.id });
  if (!result.deletedCount) return res.status(404).json({ error: 'Review not found' });
  return res.status(204).end();
});

module.exports = router;
