const mongoose = require('mongoose');

const { Schema, model } = mongoose;
const MEDIA_TYPES = ['movie', 'tv'];

const favouriteSchema = new Schema(
  {
    tmdbId: { type: Number, required: true },
    mediaType: { type: String, enum: MEDIA_TYPES, required: true },
    title: String,
    posterPath: String,
    addedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    favourites: [favouriteSchema],
  },
  { timestamps: true }
);

const reviewSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    tmdbId: { type: Number, required: true },
    mediaType: { type: String, enum: MEDIA_TYPES, required: true },
    rating: { type: Number, min: 1, max: 10, required: true },
    text: { type: String, trim: true, maxlength: 2000, default: '' },
  },
  { timestamps: true }
);
// One review per user per title
reviewSchema.index({ user: 1, tmdbId: 1, mediaType: 1 }, { unique: true });
reviewSchema.index({ tmdbId: 1, mediaType: 1, createdAt: -1 });

module.exports = {
  User: model('User', userSchema),
  Review: model('Review', reviewSchema),
  MEDIA_TYPES,
};
