import { Navigate, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import { useApp } from './context';
import AuthPage from './pages/AuthPage';
import Browse from './pages/Browse';
import Details from './pages/Details';
import Home from './pages/Home';
import MyList from './pages/MyList';
import Search from './pages/Search';

export default function App() {
  const { user } = useApp();
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/movies" element={<Browse type="movie" />} />
        <Route path="/tv" element={<Browse type="tv" />} />
        <Route path="/search" element={<Search />} />
        <Route path="/title/:type/:id" element={<Details />} />
        <Route path="/my-list" element={user ? <MyList /> : <Navigate to="/login" />} />
        <Route path="/login" element={<AuthPage />} />
        <Route path="*" element={<p className="page">Page not found.</p>} />
      </Routes>
      <footer className="footer">
        This product uses the TMDB API but is not endorsed or certified by TMDB. Built as a portfolio project.
      </footer>
    </>
  );
}
