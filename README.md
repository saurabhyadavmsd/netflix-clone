# Netflix Clone (Streamflix)

A responsive movie and TV series streaming-style platform built with **React, Node.js, Express, MongoDB and the TMDB API**. Users can register, sign in, browse and search titles, watch YouTube trailers, keep a favourites list and write reviews, with dark/light mode and skeleton loading.

## Features

- **Registration and authentication:** bcrypt-hashed passwords, JWT sessions
- **Browse:** trending hero banner; rows of popular, top-rated, action and comedy titles; movie and TV pages with genre filters and "load more"
- **Search** across movies and TV shows
- **Title pages:** backdrop, poster, rating, genres, runtime or seasons, cast and similar titles
- **YouTube trailers** in a modal player (the best official trailer is picked automatically)
- **My List:** add and remove favourites, saved per user in MongoDB
- **Reviews:** one 1–10 rating and review per user per title (editable and deletable), with the average shown
- **Dark mode / light mode** toggle, remembered between visits
- **Skeleton loading** placeholders with a shimmer effect for rows, grids and title pages
- **Responsive** layout for desktop and mobile

## Architecture

```
React (Vite) ──/api──► Express API ──► MongoDB (users, favourites, reviews)
                              └──────► TMDB API (cached server-side proxy; the key never reaches the browser)
```

| Path | Purpose |
|---|---|
| `server/src/tmdb.js` | TMDB client with a 10-minute in-memory cache and trailer selection |
| `server/src/routes/tmdbRoutes.js` | `/api/tmdb/...`: trending, lists, discover by genre, search, details |
| `server/src/routes/library.js` | `/api/favourites` and `/api/reviews` |
| `server/src/routes/auth.js` | Register, sign in, current user |
| `client/src/pages/` | Home, Movies/TV browse, Search, Title details, My List, Sign in |
| `client/src/components/` | Navbar, poster rows and grids with skeletons, trailer modal, reviews |

## Setup

1. Get a free TMDB API key at https://www.themoviedb.org/settings/api (use the "API Read Access Token").
2. Copy `.env.example` to `.env` and fill in `TMDB_READ_TOKEN` and `JWT_SECRET`.

### Docker

```bash
docker compose up --build
```

Open http://localhost:8080.

### Local development

Needs Node.js 18+ and MongoDB on `localhost:27017`.

```bash
cd server && cp ../.env .env && npm install && npm run dev   # API on :5000
cd client && npm install && npm run dev                      # http://localhost:5173
```

## Tests

```bash
cd server && npm test
```

- `tmdb.test.js` mocks TMDB, so it needs no network or database.
- `library.test.js` covers auth, favourites and reviews against an in-memory MongoDB (`mongodb-memory-server` downloads a MongoDB binary on its first run).

## Attribution

This product uses the TMDB API but is not endorsed or certified by TMDB. "Netflix" is a trademark of Netflix, Inc.; this is an unaffiliated portfolio project and uses its own name and logo.
