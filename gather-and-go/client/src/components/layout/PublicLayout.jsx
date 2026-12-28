import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';

const links = ['experiences', 'destinations', 'trips', 'stays', 'about', 'contact'];

export default function PublicLayout() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const whatsapp = import.meta.env.VITE_WHATSAPP || '918590942157';

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    setOpen(false);
  }, [pathname]);

  const navClass = ({ isActive }) =>
    `rounded-full px-4 py-2 text-sm font-medium capitalize transition ${isActive ? 'bg-leaf text-white shadow-sm' : 'text-stone-600 hover:bg-leaf/10 hover:text-leaf'}`;

  return (
    <>
      <header className="sticky top-0 z-20 border-b border-leaf/10 bg-mist/90 shadow-sm backdrop-blur-xl">
        <div className="mx-auto flex h-[4.5rem] max-w-6xl items-center justify-between px-6">
          <Link to="/" className="group flex items-center gap-3 text-leaf">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-leaf font-display text-xl text-white shadow-sm transition group-hover:-rotate-3">
              G
            </span>
            <span>
              <span className="block text-lg leading-tight font-bold">Gather&amp;Go</span>
              <span className="block text-[0.65rem] font-medium tracking-[0.18em] text-stone-500 uppercase">Stories worth living</span>
            </span>
          </Link>
          <button className="cursor-pointer rounded-full border border-leaf/20 bg-white px-4 py-2 text-sm font-medium text-leaf shadow-sm transition hover:bg-leaf/5 md:hidden"
            aria-expanded={open} aria-controls="menu" aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setOpen(!open)}>
            {open ? 'Close' : 'Menu'}
          </button>
          <nav id="menu" className={`${open ? 'flex' : 'hidden'} absolute inset-x-0 top-[4.5rem] flex-col gap-1 border-b border-leaf/10 bg-mist/95 p-4 shadow-lg backdrop-blur-xl md:static md:flex md:flex-row md:items-center md:gap-1 md:border-0 md:bg-transparent md:p-0 md:shadow-none md:backdrop-blur-none`}>
            {links.map((l) => <NavLink key={l} to={`/${l}`} className={navClass}>{l}</NavLink>)}
          </nav>
        </div>
      </header>

      <main className="mx-auto min-h-screen max-w-6xl px-6 py-8">
        <div key={pathname} className="page-enter"><Outlet /></div>
      </main>

      <footer className="bg-linear-to-br from-[#0d3328] via-leaf to-[#174a37] px-6 text-white">
        <div className="mx-auto max-w-6xl py-12 md:py-16">
          <div className="grid gap-10 md:grid-cols-[1.4fr_.8fr_1fr]">
            <div>
              <Link to="/" className="inline-flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/20 bg-white/10 font-display text-2xl">G</span>
                <span className="text-2xl font-bold">Gather&amp;Go</span>
              </Link>
              <p className="mt-4 max-w-sm leading-relaxed text-white/70">
                Thoughtful journeys through Kerala, made richer by the people and stories along the way.
              </p>
              <a
                href="https://www.instagram.com/gatherandgo.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-white/80 transition hover:text-white"
              >
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-5 w-5">
                  <rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" strokeWidth="1.7" />
                  <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.7" />
                  <circle cx="17.5" cy="6.8" r="1" fill="currentColor" />
                </svg>
                Follow us on Instagram
              </a>
            </div>
            <div>
              <p className="mb-4 text-sm font-semibold tracking-[0.16em] text-amber-200 uppercase">Explore</p>
              <nav className="grid grid-cols-2 gap-x-4 gap-y-3 capitalize">
                {links.map((l) => <Link key={l} to={`/${l}`} className="text-white/75 transition hover:text-white">{l}</Link>)}
              </nav>
            </div>
            <div className="rounded-3xl border border-white/15 bg-white/5 p-6">
              <p className="font-display text-2xl">Have a place in mind?</p>
              <p className="mt-2 text-sm leading-relaxed text-white/70">Let’s turn that idea into a journey worth remembering.</p>
              <Link to="/contact" className="mt-5 inline-flex rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-leaf transition hover:bg-amber-100">
                Plan a trip <span aria-hidden="true" className="ml-2">→</span>
              </Link>
            </div>
          </div>
          <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-5 text-sm text-white/60">
            <p>© {new Date().getFullYear()} Gather&amp;Go</p>
            <div className="flex flex-wrap items-center gap-4">
              <p>Made for people, places &amp; stories.</p>
              <Link to="/admin/login" className="transition hover:text-white">Admin login</Link>
            </div>
          </div>
        </div>
      </footer>

      {whatsapp && (
        <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noreferrer" aria-label="Chat with us on WhatsApp" title="Chat with us on WhatsApp"
          className="fixed right-4 bottom-4 z-20 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition hover:bg-[#1ebe5d]">
          <svg aria-hidden="true" viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8">
            <path d="M20.5 11.5a8.4 8.4 0 0 1-12.4 7.4L3 20l1.2-4.8A8.4 8.4 0 1 1 20.5 11.5Z" />
            <path d="M8.2 7.7c.2-.5.5-.5.8-.5h.5c.2 0 .4.1.5.4l.8 1.9c.1.2.1.4 0 .5l-.6.7c-.2.2-.2.4-.1.6.4.7 1 1.3 1.7 1.7.2.1.4.1.6-.1l.7-.7c.2-.2.4-.2.6-.1l1.8.9c.2.1.3.3.3.5 0 .3-.2 1.1-.7 1.4-.5.4-1.1.5-1.8.3-1-.3-2.2-.9-3.3-1.9-1-.9-1.7-2.1-1.9-3.1-.2-.9 0-1.6.3-2.1Z" />
          </svg>
        </a>
      )}
    </>
  );
}
