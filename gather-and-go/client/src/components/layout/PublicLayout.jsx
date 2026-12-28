import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';

const links = ['experiences', 'destinations', 'trips', 'stays', 'about', 'contact'];

export default function PublicLayout() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(window.scrollY > 24);
  const whatsapp = import.meta.env.VITE_WHATSAPP || '918590942157';
  const overHero = pathname === '/' && !scrolled;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    const updateScrollState = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', updateScrollState, { passive: true });
    return () => window.removeEventListener('scroll', updateScrollState);
  }, []);

  const navClass = ({ isActive }) => {
    const activeTone = overHero && open ? 'bg-cream text-forest' : 'bg-forest text-cream';
    const tone = isActive
      ? activeTone
      : overHero ? 'text-cream/90 hover:bg-cream/15 hover:text-cream' : 'text-muted hover:bg-forest/10 hover:text-forest';
    return `rounded-full px-4 py-2 text-sm font-medium capitalize transition ${tone}`;
  };
  const headerTheme = overHero
    ? 'border-white/30 bg-cream/20 text-cream'
    : 'border-forest/10 bg-cream/75 text-ink';
  const menuTheme = overHero
    ? 'border-white/20 bg-forest/95 text-cream'
    : 'border-forest/10 bg-cream/95 text-ink';

  return (
    <>
      <header className={`fixed top-4 left-1/2 z-50 w-[92%] max-w-6xl -translate-x-1/2 rounded-full border shadow-[0_8px_32px_rgba(11,61,40,0.12)] backdrop-blur-xl backdrop-saturate-150 transition-colors duration-300 ${headerTheme}`}>
        <div className="flex h-16 items-center justify-between px-4 sm:px-6">
          <Link to="/" className={`group flex items-center gap-3 transition-colors ${overHero ? 'text-cream' : 'text-forest'}`}>
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-forest font-display text-xl text-cream transition group-hover:-rotate-3">
              G
            </span>
            <span>
              <span className="block text-lg leading-tight font-bold">Gather&amp;Go</span>
              <span className={`block text-[0.65rem] font-medium tracking-[0.18em] uppercase ${overHero ? 'text-cream/70' : 'text-muted'}`}>Stories worth living</span>
            </span>
          </Link>
          <button className={`cursor-pointer rounded-full border px-4 py-2 text-sm font-medium transition md:hidden ${overHero ? 'border-white/30 bg-cream/10 text-cream hover:bg-cream/20' : 'border-forest/20 bg-cream/60 text-forest hover:bg-cream'}`}
            aria-expanded={open} aria-controls="menu" aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setOpen(!open)}>
            {open ? 'Close' : 'Menu'}
          </button>
          <nav id="menu" className={`${open ? 'flex' : 'hidden'} absolute inset-x-0 top-[calc(100%+0.5rem)] flex-col gap-1 rounded-3xl border p-3 shadow-[0_8px_32px_rgba(11,61,40,0.12)] backdrop-blur-xl md:static md:flex md:flex-row md:items-center md:gap-1 md:rounded-none md:border-0 md:bg-transparent md:p-0 md:shadow-none md:backdrop-blur-none ${menuTheme}`}>
            {links.filter((link) => link !== 'contact').map((l) => <NavLink key={l} to={`/${l}`} className={navClass}>{l}</NavLink>)}
            <Link to="/contact" className="rounded-full bg-forest px-4 py-2 text-center text-sm font-semibold text-cream transition hover:bg-forest/90">
              Plan a trip
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto min-h-screen max-w-6xl px-6 pt-28 pb-8">
        <div key={pathname} className="page-enter"><Outlet /></div>
      </main>

      <footer className="bg-forest px-6 text-cream">
        <div className="mx-auto max-w-6xl py-8 md:py-10">
          <div className="grid gap-8 md:grid-cols-[1.4fr_.8fr_1fr]">
            <div>
              <Link to="/" className="inline-flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/20 bg-white/10 font-display text-2xl">G</span>
                <span className="text-2xl font-bold">Gather&amp;Go</span>
              </Link>
              <p className="mt-3 max-w-sm leading-relaxed text-[#C9D6CE]">
                Thoughtful journeys through Kerala, made richer by the people and stories along the way.
              </p>
              <a
                href="https://www.instagram.com/gatherandgo.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#C9D6CE] transition hover:text-cream"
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
              <p className="mb-3 text-[11px] font-semibold tracking-[0.16em] text-[#C9D6CE] uppercase">Explore</p>
              <nav className="grid grid-cols-2 gap-x-4 gap-y-2 capitalize">
                {links.map((l) => <Link key={l} to={`/${l}`} className="text-[#C9D6CE] transition hover:text-cream">{l}</Link>)}
              </nav>
            </div>
            <div className="rounded-2xl border border-dark-border bg-white/5 p-5">
              <p className="font-display text-xl">Have a place in mind?</p>
              <p className="mt-2 text-sm leading-relaxed text-[#C9D6CE]">Let’s turn that idea into a journey worth remembering.</p>
              <Link to="/contact" className="mt-4 inline-flex rounded-full bg-cream px-5 py-2.5 text-sm font-semibold text-forest transition hover:bg-sand">
                Plan a trip <span aria-hidden="true" className="ml-2">→</span>
              </Link>
            </div>
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-dark-border pt-5 text-xs text-[#C9D6CE] sm:text-sm">
            <p>© {new Date().getFullYear()} Gather&amp;Go</p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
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
