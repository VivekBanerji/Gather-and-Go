import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { errorText } from '../../api';
import munnarImage from '../../images/contact-munnar.jpg';

export default function Login() {
  const { token, user, login } = useAuth();
  const [error, setError] = useState('');
  if (token && user) return <Navigate to={user.role === 'instructor' ? '/instructor/dashboard' : '/admin'} replace />;

  const submit = async (e) => {
    e.preventDefault();
    const { email, password } = Object.fromEntries(new FormData(e.target));
    try { await login(email, password); } catch (err) { setError(errorText(err)); }
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-leaf px-4 py-10">
      <img src={munnarImage} alt="" className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-linear-to-br from-leaf/90 via-leaf/70 to-black/65" />
      <form onSubmit={submit} className="relative grid w-full max-w-md gap-4 rounded-[2rem] border border-white/50 bg-mist/95 p-7 shadow-2xl backdrop-blur-xl md:p-10">
        <Link to="/" className="text-sm font-medium text-leaf hover:underline">← Back to Gather&amp;Go</Link>
        <div className="pb-2">
          <p className="text-sm font-semibold tracking-[0.18em] text-sun uppercase">Gather&amp;Go workspace</p>
          <h1 className="mt-2 font-display text-4xl text-leaf">Welcome back.</h1>
          <p className="mt-2 text-stone-600">Sign in to manage your journeys and enquiries.</p>
        </div>
        <label className="grid gap-1.5 text-sm font-medium text-stone-700">
          Email
          <input name="email" type="email" placeholder="you@example.com" autoComplete="username" required />
        </label>
        <label className="grid gap-1.5 text-sm font-medium text-stone-700">
          Password
          <input name="password" type="password" placeholder="Your password" autoComplete="current-password" required />
        </label>
        <button className="btn w-full">Log in</button>
        {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      </form>
    </main>
  );
}
