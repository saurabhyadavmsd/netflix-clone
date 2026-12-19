import { useEffect, useState } from 'react';
import { api } from '../api';
import { Grid } from '../components/Cards';
import { useFetch } from '../context';

export default function Browse({ type }) {
  const genres = useFetch(`/tmdb/genres/${type}`);
  const [genre, setGenre] = useState('');
  const [page, setPage] = useState(1);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => { setGenre(''); }, [type]);
  useEffect(() => { setItems([]); setPage(1); }, [type, genre]);
  useEffect(() => {
    setLoading(true);
    api(`/tmdb/discover/${type}?page=${page}${genre ? `&genre=${genre}` : ''}`)
      .then((d) => {
        setItems((prev) => (page === 1 ? d.results : [...prev, ...d.results]));
        setTotalPages(d.total_pages);
      })
      .finally(() => setLoading(false));
  }, [type, genre, page]);

  return (
    <div className="page">
      <div className="page-head">
        <h1>{type === 'movie' ? 'Movies' : 'TV Shows'}</h1>
        <select value={genre} onChange={(e) => setGenre(e.target.value)}>
          <option value="">All genres</option>
          {genres.data?.genres.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
        </select>
      </div>
      <Grid items={items} loading={loading && page === 1} type={type} />
      {page < totalPages && !loading && (
        <button className="btn more" onClick={() => setPage(page + 1)}>Load more</button>
      )}
    </div>
  );
}
