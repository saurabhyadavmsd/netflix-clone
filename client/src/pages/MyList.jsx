import { Grid } from '../components/Cards';
import { useApp } from '../context';

export default function MyList() {
  const { favourites } = useApp();
  return (
    <div className="page">
      <h1>My List</h1>
      {favourites.length === 0 ? (
        <p className="muted">Titles you add to My List appear here.</p>
      ) : (
        <Grid items={favourites} loading={false} />
      )}
    </div>
  );
}
