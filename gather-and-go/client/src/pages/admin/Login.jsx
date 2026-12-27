import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { errorText } from '../../api';

export default function Login() {
  const { token, login } = useAuth();
  const [error, setError] = useState('');
  if (token) return <Navigate to="/admin" replace />;

  const submit = async (e) => {
    e.preventDefault();
    const { email, password } = Object.fromEntries(new FormData(e.target));
    try { await login(email, password); } catch (err) { setError(errorText(err)); }
  };

  return (
    <form onSubmit={submit} className="mx-auto mt-24 grid max-w-sm gap-3 px-4">
      <h1 className="text-2xl font-bold">Admin login</h1>
      <input name="email" type="email" placeholder="Email" aria-label="Email" required />
      <input name="password" type="password" placeholder="Password" aria-label="Password" required />
      <button className="btn">Log in</button>
      <p role="alert" className="text-red-700">{error}</p>
    </form>
  );
}
