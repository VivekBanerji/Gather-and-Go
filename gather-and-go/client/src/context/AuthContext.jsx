import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, errorText } from '../api';
import Status from '../components/Status.jsx';

const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => sessionStorage.getItem('token'));
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(sessionStorage.getItem('token')));
  const [error, setError] = useState('');

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    sessionStorage.setItem('token', data.token);
    setUser(data.user);
    setToken(data.token);
    setError('');
  };

  const logout = useCallback(() => {
    sessionStorage.removeItem('token');
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    if (!token) {
      setLoading(false);
      setUser(null);
      return undefined;
    }

    let active = true;
    setLoading(true);
    api.get('/auth/me')
      .then(({ data }) => active && setUser(data))
      .catch((err) => {
        if (!active) return;
        if (err.response?.status === 401) logout();
        else setError(errorText(err));
      })
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [token, logout]);

  if (loading && !user)
    return <Status loading error={error} />;

  return <AuthContext.Provider value={{ token, user, login, logout, error }}>{children}</AuthContext.Provider>;
}
