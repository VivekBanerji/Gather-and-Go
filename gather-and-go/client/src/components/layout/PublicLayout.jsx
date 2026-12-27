import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';

const links = ['experiences', 'destinations', 'stays', 'about', 'contact'];

export default function PublicLayout() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const whatsapp = import.meta.env.VITE_WHATSAPP;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    setOpen(false);
  }, [pathname]);

  const navClass = ({ isActive }) =>
    `rounded-full px-4 py-2 capitalize ${isActive ? 'bg-leaf text-white' : 'hover:bg-leaf/10'}`;

  return (
    <>
      <header className="sticky top-0 z-20 border-b border-stone-200 bg-mist">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <Link to="/" className="text-xl font-bold text-leaf">Gather&amp;Go</Link>
          <button className="cursor-pointer rounded-full border border-stone-300 px-4 py-2 md:hidden"
            aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
            {open ? 'Close' : 'Menu'}
          </button>
          <nav id="menu" className={`${open ? 'flex' : 'hidden'} absolute inset-x-0 top-16 flex-col gap-1 border-b border-stone-200 bg-mist p-4 md:static md:flex md:flex-row md:border-0 md:p-0`}>
            {links.map((l) => <NavLink key={l} to={`/${l}`} className={navClass}>{l}</NavLink>)}
          </nav>
        </div>
      </header>

      <main className="mx-auto min-h-screen max-w-6xl px-6 py-8">
        <div key={pathname} className="page-enter"><Outlet /></div>
      </main>

      <footer className="bg-leaf px-6 py-10 text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-6">
          <div>
            <p className="text-xl font-bold">Gather&amp;Go</p>
            <p>Stories Worth Living</p>
          </div>
          <nav className="flex flex-wrap gap-4 capitalize">
            {links.map((l) => <Link key={l} to={`/${l}`} className="hover:underline">{l}</Link>)}
          </nav>
        </div>
        <p className="mx-auto mt-6 max-w-6xl text-sm">© {new Date().getFullYear()} Gather&amp;Go</p>
      </footer>

      {whatsapp && (
        <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noreferrer"
          className="fixed right-4 bottom-4 z-20 rounded-full bg-green-700 px-5 py-3 font-medium text-white shadow-lg">
          WhatsApp us
        </a>
      )}
    </>
  );
}
