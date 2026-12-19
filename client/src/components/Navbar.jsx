import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useApp } from '../context';

export default function Navbar() {
  const { user, logout, theme, setTheme } = useApp();
  const [q, setQ] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const submit = (e) => {
    e.preventDefault();
    if (q.trim()) navigate(`/search?q=${encodeURIComponent(q.trim())}`);
  };

  return (
    <header className={`navbar ${scrolled ? 'solid' : ''}`}>
      <Link to="/" className="logo">STREAMFLIX</Link>
      <nav className="links">
        <NavLink to="/" end>Home</NavLink>
        <NavLink to="/movies">Movies</NavLink>
        <NavLink to="/tv">TV Shows</NavLink>
        {user && <NavLink to="/my-list">My List</NavLink>}
      </nav>
      <form onSubmit={submit} className="search">
        <input aria-label="Search" placeholder="Titles, people, genres" value={q} onChange={(e) => setQ(e.target.value)} />
      </form>
      <button
        className="icon"
        title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
      >
        {theme === 'dark' ? '☀️' : '🌙'}
      </button>
      {user ? (
        <button className="ghost" onClick={logout}>Sign out</button>
      ) : (
        <Link className="btn" to="/login">Sign in</Link>
      )}
    </header>
  );
}
