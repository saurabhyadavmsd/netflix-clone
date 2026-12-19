import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useApp } from '../context';

export default function Reviews({ type, id }) {
  const { user } = useApp();
  const [data, setData] = useState(null);
  const [rating, setRating] = useState(8);
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const load = () => api(`/reviews/${type}/${id}`).then(setData).catch((e) => setError(e.message));

  useEffect(() => { load(); }, [type, id]);
  useEffect(() => {
    const mine = data?.reviews.find((r) => r.user?._id === user?.id);
    if (mine) { setRating(mine.rating); setText(mine.text); }
  }, [data, user]);

  async function submit(e) {
    e.preventDefault();
    setError('');
    try {
      await api(`/reviews/${type}/${id}`, { method: 'PUT', body: { rating: Number(rating), text } });
      load();
    } catch (err) { setError(err.message); }
  }
  async function remove(reviewId) {
    await api(`/reviews/${reviewId}`, { method: 'DELETE' });
    setText('');
    load();
  }

  return (
    <section className="reviews">
      <h2>
        Reviews {data?.count ? <span className="muted">· ★ {data.average}/10 from {data.count}</span> : null}
      </h2>
      {user ? (
        <form onSubmit={submit} className="review-form">
          <label>
            Your rating: <strong>{rating}</strong>/10
            <input type="range" min="1" max="10" value={rating} onChange={(e) => setRating(e.target.value)} />
          </label>
          <textarea placeholder="What did you think?" maxLength={2000} value={text} onChange={(e) => setText(e.target.value)} />
          <button className="btn" type="submit">Save review</button>
        </form>
      ) : (
        <p className="muted"><Link to="/login">Sign in</Link> to write a review.</p>
      )}
      {error && <p className="error">{error}</p>}
      {data?.reviews.map((r) => (
        <article key={r._id} className="review">
          <div><strong>{r.user?.name}</strong> <span className="badge">★ {r.rating}</span>{' '}
            <span className="muted small">{new Date(r.updatedAt).toLocaleDateString()}</span></div>
          {r.text && <p>{r.text}</p>}
          {r.user?._id === user?.id && <button className="link" onClick={() => remove(r._id)}>Delete</button>}
        </article>
      ))}
      {data && data.count === 0 && <p className="muted">No reviews yet. Be the first!</p>}
    </section>
  );
}
