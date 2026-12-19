import { Link } from 'react-router-dom';
import { IMG, titleOf, typeOf, yearOf } from '../api';

export function SkeletonCard() {
  return <div className="card skeleton" aria-hidden="true" />;
}

export function MediaCard({ item, type }) {
  const mediaType = typeOf(item, type);
  const poster = item.poster_path || item.posterPath;
  const id = item.id || item.tmdbId;
  return (
    <Link to={`/title/${mediaType}/${id}`} className="card" title={titleOf(item)}>
      {poster ? (
        <img src={`${IMG}/w342${poster}`} alt={titleOf(item)} loading="lazy" />
      ) : (
        <div className="no-poster">{titleOf(item)}</div>
      )}
      <div className="card-info">
        <strong>{titleOf(item)}</strong>
        <span>
          {yearOf(item)} {item.vote_average ? `· ★ ${item.vote_average.toFixed(1)}` : ''}
        </span>
      </div>
    </Link>
  );
}

/** A horizontal, scrollable row of posters with skeletons while loading. */
export function Row({ title, items, loading, type }) {
  return (
    <section className="row">
      <h2>{title}</h2>
      <div className="scroller">
        {loading
          ? Array.from({ length: 8 }, (_, i) => <SkeletonCard key={i} />)
          : (items || []).map((m) => <MediaCard key={`${typeOf(m, type)}-${m.id}`} item={m} type={type} />)}
      </div>
    </section>
  );
}

export function Grid({ items, loading, type }) {
  return (
    <div className="grid">
      {loading
        ? Array.from({ length: 12 }, (_, i) => <SkeletonCard key={i} />)
        : items.map((m) => <MediaCard key={`${typeOf(m, type)}-${m.id || m.tmdbId}`} item={m} type={type} />)}
    </div>
  );
}
