import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { IMG, titleOf, yearOf } from '../api';
import { Row } from '../components/Cards';
import Reviews from '../components/Reviews';
import TrailerModal from '../components/TrailerModal';
import { useApp, useFetch } from '../context';

function DetailsSkeleton() {
  return (
    <div className="details">
      <div className="backdrop skeleton" />
      <div className="details-body">
        <div className="poster skeleton" />
        <div className="info">
          <div className="line skeleton w60" />
          <div className="line skeleton w40" />
          <div className="line skeleton" />
          <div className="line skeleton" />
          <div className="line skeleton w80" />
        </div>
      </div>
    </div>
  );
}

export default function Details() {
  const { type, id } = useParams();
  const { data: m, loading, error } = useFetch(`/tmdb/${type}/${id}`);
  const { user, isFavourite, toggleFavourite } = useApp();
  const [showTrailer, setShowTrailer] = useState(false);
  const navigate = useNavigate();

  if (loading) return <DetailsSkeleton />;
  if (error) return <p className="page error">{error.message}</p>;
  const fav = isFavourite(type, m.id);
  const runtime = m.runtime || m.episode_run_time?.[0];

  return (
    <div className="details">
      <div className="backdrop" style={{ backgroundImage: m.backdrop_path ? `url(${IMG}/original${m.backdrop_path})` : 'none' }} />
      <div className="details-body">
        {m.poster_path ? <img className="poster" src={`${IMG}/w500${m.poster_path}`} alt={titleOf(m)} /> : <div className="poster" />}
        <div className="info">
          <h1>{titleOf(m)} <span className="muted">({yearOf(m)})</span></h1>
          <p className="meta">
            ★ {m.vote_average?.toFixed(1)} · {m.genres?.map((g) => g.name).join(', ')}
            {runtime ? ` · ${runtime} min` : ''}
            {m.number_of_seasons ? ` · ${m.number_of_seasons} season${m.number_of_seasons > 1 ? 's' : ''}` : ''}
          </p>
          {m.tagline && <p className="tagline">“{m.tagline}”</p>}
          <p>{m.overview}</p>
          <div className="actions">
            {m.trailer && <button className="btn" onClick={() => setShowTrailer(true)}>▶ Play trailer</button>}
            <button className="ghost" onClick={() => (user ? toggleFavourite(type, m) : navigate('/login'))}>
              {fav ? '✓ In My List' : '+ My List'}
            </button>
          </div>
          {m.cast?.length > 0 && <p className="muted small">Starring {m.cast.slice(0, 6).map((c) => c.name).join(', ')}</p>}
        </div>
      </div>
      {m.similar?.length > 0 && <div className="rows"><Row title="More like this" items={m.similar} type={type} /></div>}
      <Reviews type={type} id={m.id} />
      {showTrailer && <TrailerModal trailer={m.trailer} onClose={() => setShowTrailer(false)} />}
    </div>
  );
}
