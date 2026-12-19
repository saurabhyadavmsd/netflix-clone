import { useState } from 'react';
import { Link } from 'react-router-dom';
import { IMG, titleOf, typeOf } from '../api';
import { Row } from '../components/Cards';
import { useFetch } from '../context';

const ROWS = [
  ['Trending this week', '/tmdb/trending'],
  ['Popular movies', '/tmdb/movie/list/popular', 'movie'],
  ['Top rated movies', '/tmdb/movie/list/top_rated', 'movie'],
  ['Popular TV shows', '/tmdb/tv/list/popular', 'tv'],
  ['Top rated TV shows', '/tmdb/tv/list/top_rated', 'tv'],
  ['Action', '/tmdb/discover/movie?genre=28', 'movie'],
  ['Comedy', '/tmdb/discover/movie?genre=35', 'movie'],
];

function Hero({ items }) {
  const [index] = useState(() => Math.floor(Math.random() * 5));
  const pick = items?.filter((m) => m.backdrop_path)[index];
  if (!items) return <div className="hero skeleton" />;
  if (!pick) return null;
  return (
    <div className="hero" style={{ backgroundImage: `url(${IMG}/original${pick.backdrop_path})` }}>
      <div className="hero-content">
        <h1>{titleOf(pick)}</h1>
        <p>{pick.overview?.slice(0, 220)}{pick.overview?.length > 220 ? '…' : ''}</p>
        <Link className="btn" to={`/title/${typeOf(pick)}/${pick.id}`}>▶ More info</Link>
      </div>
    </div>
  );
}

function FetchRow({ title, path, type }) {
  const { data, loading, error } = useFetch(path);
  if (error) return null;
  return <Row title={title} items={data?.results} loading={loading} type={type} />;
}

export default function Home() {
  const trending = useFetch('/tmdb/trending');
  if (trending.error) {
    return <p className="page error">Could not load movies: {trending.error.message}</p>;
  }
  return (
    <>
      <Hero items={trending.data?.results} />
      <div className="rows">
        {ROWS.map(([title, path, type]) => <FetchRow key={path} title={title} path={path} type={type} />)}
      </div>
    </>
  );
}
