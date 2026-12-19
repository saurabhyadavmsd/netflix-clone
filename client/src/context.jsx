import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from './api';

const AppContext = createContext(null);
const favKey = (type, id) => `${type}:${id}`;

export function AppProvider({ children }) {
  const [user, setUser] = useState(null);
  const [favourites, setFavourites] = useState([]);
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'dark');

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('theme', theme);
  }, [theme]);

  const loadFavourites = useCallback(() => api('/favourites').then(setFavourites).catch(() => setFavourites([])), []);

  useEffect(() => {
    if (!localStorage.getItem('token')) return;
    api('/auth/me')
      .then((d) => {
        setUser(d.user);
        loadFavourites();
      })
      .catch(() => localStorage.removeItem('token'));
  }, [loadFavourites]);

  const login = (data) => {
    localStorage.setItem('token', data.token);
    setUser(data.user);
    loadFavourites();
  };
  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    setFavourites([]);
  };

  const isFavourite = (type, id) => favourites.some((f) => favKey(f.mediaType, f.tmdbId) === favKey(type, id));
  const toggleFavourite = async (type, item) => {
    const path = `/favourites/${type}/${item.id}`;
    if (isFavourite(type, item.id)) {
      setFavourites((fs) => fs.filter((f) => favKey(f.mediaType, f.tmdbId) !== favKey(type, item.id)));
      await api(path, { method: 'DELETE' });
    } else {
      const entry = { tmdbId: item.id, mediaType: type, title: item.title || item.name, posterPath: item.poster_path };
      setFavourites((fs) => [entry, ...fs]);
      await api(path, { method: 'PUT', body: { title: entry.title, posterPath: entry.posterPath } });
    }
  };

  return (
    <AppContext.Provider value={{ user, login, logout, theme, setTheme, favourites, isFavourite, toggleFavourite }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);

/** Fetch helper hook: returns {data, error, loading}. */
export function useFetch(path) {
  const [state, setState] = useState({ data: null, error: null, loading: true });
  useEffect(() => {
    if (!path) return undefined;
    let cancelled = false;
    setState({ data: null, error: null, loading: true });
    api(path)
      .then((data) => !cancelled && setState({ data, error: null, loading: false }))
      .catch((error) => !cancelled && setState({ data: null, error, loading: false }));
    return () => {
      cancelled = true;
    };
  }, [path]);
  return state;
}
