import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';

const links = [['', 'Enquiries'], ['places', 'Places'], ['experiences', 'Experiences'], ['trips', 'Trips'], ['stays', 'Stays']];

export default function Dashboard() {
  const { logout } = useAuth();
  return (
    <div className="mx-auto max-w-4xl p-6">
      <nav className="mb-6 flex flex-wrap gap-4">
        {links.map(([to, label]) => (
          <NavLink key={label} end to={`/admin/${to}`} className={({ isActive }) => (isActive ? 'font-bold text-sun' : '')}>{label}</NavLink>
        ))}
        <button onClick={logout} className="ml-auto underline">Log out</button>
      </nav>
      <Outlet />
    </div>
  );
}
