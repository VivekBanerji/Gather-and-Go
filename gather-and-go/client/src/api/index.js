import axios from 'axios';
import { useCallback, useEffect, useState } from 'react';

export const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api' });

api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(undefined, (error) => {
  if (error.response?.status === 401 && sessionStorage.getItem('token')) {
    sessionStorage.removeItem('token');
    location.assign('/admin/login');
  }
  return Promise.reject(error);
});

export const errorText = (e) => e.response?.data?.message || 'Could not reach the server';

export function useFetch(url) {
  const [state, setState] = useState({ loading: true });
  const [version, setVersion] = useState(0);
  const reload = useCallback(() => setVersion((v) => v + 1), []);
  useEffect(() => {
    let live = true;
    setState((s) => (s.url === url ? s : { loading: true, url }));
    api.get(url)
      .then((r) => live && setState({ url, data: r.data }))
      .catch((e) => live && setState({ url, error: errorText(e) }));
    return () => { live = false; };
  }, [url, version]);
  return { ...state, reload };
}
