import { useSearchParams } from 'react-router-dom';
import { Grid } from '../components/Cards';
import { useFetch } from '../context';

export default function Search() {
  const [params] = useSearchParams();
  const q = params.get('q') || '';
  const { data, loading, error } = useFetch(q ? `/tmdb/search?q=${encodeURIComponent(q)}` : null);
  return (
    <div className="page">
      <h1>Results for “{q}”</h1>
      {error && <p className="error">{error.message}</p>}
      <Grid items={data?.results || []} loading={Boolean(q) && loading} />
      {data && data.results.length === 0 && <p className="muted">No movies or shows found.</p>}
    </div>
  );
}
