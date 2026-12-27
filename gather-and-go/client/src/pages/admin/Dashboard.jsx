import { Link, NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';

const adminLinks = [
  ['', 'Enquiries'], ['registrations', 'Registrations'], ['reservations', 'Reservations'],
  ['tourists', 'Tourists'], ['slots', 'Slots'], ['instructors', 'Instructors'],
  ['coadmins', 'Co-Admins'], ['about', 'About page'], ['places', 'Places'],
  ['experiences', 'Experiences'], ['trips', 'Trips'], ['stays', 'Stays'],
];
const coAdminLinks = [
  ['', 'Enquiries'], ['registrations', 'Registrations'], ['reservations', 'Reservations'],
  ['tourists', 'Tourists'], ['slots', 'Slots'], ['instructors', 'Instructors'],
];

export default function Dashboard() {
  const { logout, user } = useAuth();
  const links = user.role === 'admin' ? adminLinks : coAdminLinks;
  return (
    <div className="min-h-screen bg-mist px-4 py-6 md:px-8 md:py-10">
      <div className="mx-auto max-w-6xl">
        <header className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-linear-to-r from-[#0d3328] to-leaf px-6 py-6 text-white shadow-lg md:px-8">
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] text-amber-200 uppercase">Gather&amp;Go · Workspace</p>
            <h1 className="mt-1 font-display text-3xl md:text-4xl">Admin studio</h1>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/" className="rounded-full border border-white/30 px-4 py-2 text-sm font-medium text-white/90 transition hover:bg-white/10">
              View website
            </Link>
            <button onClick={logout} className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-leaf transition hover:bg-amber-100">
              Log out
            </button>
          </div>
        </header>
        <nav aria-label="Admin sections" className="mb-8 flex flex-wrap gap-1 rounded-2xl border border-stone-200 bg-white p-2 shadow-sm">
          {links.map(([to, label]) => (
            <NavLink key={label} end to={`/admin/${to}`} className={({ isActive }) =>
              `rounded-xl px-4 py-2.5 text-sm font-medium transition ${isActive ? 'bg-leaf text-white shadow-sm' : 'text-stone-600 hover:bg-mist hover:text-leaf'}`}>
              {label}
            </NavLink>
          ))}
        </nav>
        <main className="min-h-[50vh]"><Outlet /></main>
      </div>
    </div>
  );
}
