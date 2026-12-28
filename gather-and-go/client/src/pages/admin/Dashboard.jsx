import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { api, errorText } from '../../api';

const adminGroups = [
  ['Bookings & operations', [
    ['enquiries', 'Enquiries'], ['registrations', 'Registrations'], ['reservations', 'Reservations'],
    ['tourists', 'Tourists'], ['slots', 'Slots'],
  ]],
  ['Team', [['instructors', 'Instructors'], ['coadmins', 'Co-Admins']]],
  ['Website content', [
    ['about', 'About page'], ['slides', 'Homepage slides'], ['places', 'Places'], ['experiences', 'Experiences'],
    ['trips', 'Trips'], ['stays', 'Stays'], ['payment-settings', 'Payment settings'],
  ]],
];
const coAdminGroups = [
  ['Bookings & operations', [
    ['enquiries', 'Enquiries'], ['registrations', 'Registrations'], ['reservations', 'Reservations'],
    ['tourists', 'Tourists'], ['slots', 'Slots'],
  ]],
  ['Team', [['instructors', 'Instructors']]],
];

export default function Dashboard() {
  const { logout, user } = useAuth();
  const [openMenu, setOpenMenu] = useState(null);
  const [dropdownPosition, setDropdownPosition] = useState({ left: 0, top: 0 });
  const [notifications, setNotifications] = useState({ unreadCount: 0, latest: [] });
  const [notificationsLoaded, setNotificationsLoaded] = useState(false);
  const [notificationError, setNotificationError] = useState('');
  const notificationsRef = useRef(notifications);
  const navRef = useRef(null);
  const notificationRef = useRef(null);
  const notificationButtonRef = useRef(null);
  const triggerRefs = useRef({});
  const notificationVersion = useRef(0);
  const markingRead = useRef(false);
  const location = useLocation();
  const groups = user.role === 'admin' ? adminGroups : coAdminGroups;
  const currentPath = location.pathname.replace(/\/$/, '') || '/admin';
  const activeLink = groups.flatMap(([, links]) => links)
    .find(([to]) => currentPath === `/admin${to ? `/${to}` : ''}`);
  const activeSection = currentPath === '/admin' ? 'Overview' : activeLink?.[1] || 'Choose a section';
  const activeGroup = groups.find(([heading]) => heading === openMenu);

  const refreshNotifications = useCallback(async () => {
    const version = notificationVersion.current;
    try {
      const { data } = await api.get('/enquiries/notifications');
      if (version !== notificationVersion.current || markingRead.current) return;
      setNotifications({
        unreadCount: data.unreadCount,
        latest: Array.isArray(data.latest) ? data.latest : [],
      });
      setNotificationsLoaded(true);
      setNotificationError('');
    } catch (error) {
      if (version !== notificationVersion.current) return;
      setNotificationError(errorText(error));
    }
  }, []);

  const markEnquiriesRead = useCallback(async () => {
    if (markingRead.current) return;
    const unreadBeforeMark = notificationsRef.current.unreadCount;
    markingRead.current = true;
    notificationVersion.current += 1;
    setNotifications((current) => ({
      unreadCount: 0,
      latest: current.latest.map((enquiry) => ({ ...enquiry, isRead: true })),
    }));
    setNotificationError('');
    let markedRead = false;
    try {
      await api.patch('/enquiries/mark-read');
      notificationVersion.current += 1;
      setNotifications((current) => ({ ...current, unreadCount: 0 }));
      markedRead = true;
    } catch (error) {
      setNotificationError(errorText(error));
      setNotifications((current) => ({ ...current, unreadCount: unreadBeforeMark }));
      markingRead.current = false;
      await refreshNotifications();
    } finally {
      markingRead.current = false;
    }
    if (markedRead) await refreshNotifications();
  }, [refreshNotifications]);

  useEffect(() => {
    notificationsRef.current = notifications;
  }, [notifications]);

  const toggleGroup = (heading, event) => {
    if (openMenu === heading) {
      setOpenMenu(null);
      return;
    }

    const navBounds = navRef.current.getBoundingClientRect();
    const triggerBounds = event.currentTarget.getBoundingClientRect();
    const dropdownWidth = Math.min(352, window.innerWidth - 32, navBounds.width);
    const left = Math.max(0, Math.min(triggerBounds.left - navBounds.left, navBounds.width - dropdownWidth));
    const top = triggerBounds.bottom - navBounds.top + 8;
    setDropdownPosition({
      left,
      top,
      maxHeight: Math.max(120, window.innerHeight - navBounds.top - top - 16),
    });
    setOpenMenu(heading);
  };

  useEffect(() => {
    void refreshNotifications();
    const interval = window.setInterval(() => void refreshNotifications(), 15000);
    return () => window.clearInterval(interval);
  }, [refreshNotifications]);

  useEffect(() => {
    if (location.pathname.replace(/\/$/, '') === '/admin/enquiries') void markEnquiriesRead();
  }, [location.pathname, markEnquiriesRead]);

  useEffect(() => {
    if (!openMenu) return undefined;
    const closeOnOutsideClick = (event) => {
      if (!navRef.current?.contains(event.target) && !notificationRef.current?.contains(event.target))
        setOpenMenu(null);
    };
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') {
        setOpenMenu(null);
        if (openMenu === 'notifications') notificationButtonRef.current?.focus();
        else triggerRefs.current[openMenu]?.focus();
      }
    };
    const closeOnResize = () => setOpenMenu(null);
    document.addEventListener('pointerdown', closeOnOutsideClick);
    document.addEventListener('keydown', closeOnEscape);
    window.addEventListener('resize', closeOnResize);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick);
      document.removeEventListener('keydown', closeOnEscape);
      window.removeEventListener('resize', closeOnResize);
    };
  }, [openMenu]);

  const toggleNotifications = () => {
    if (openMenu === 'notifications') {
      setOpenMenu(null);
      return;
    }
    setOpenMenu('notifications');
    void markEnquiriesRead();
  };

  return (
    <div className="min-h-screen bg-mist px-4 py-6 md:px-8 md:py-10">
      <div className="mx-auto max-w-6xl">
        <header className="relative z-50 mb-8 overflow-visible rounded-3xl bg-linear-to-r from-[#0d3328] to-leaf text-white shadow-lg">
          <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-6 md:px-8">
            <div>
              <p className="text-xs font-semibold tracking-[0.2em] text-amber-200 uppercase">Gather&amp;Go · Workspace</p>
              <h1 className="mt-1 font-display text-3xl md:text-4xl">
                <Link to="/admin" className="rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-200">
                  Admin studio
                </Link>
              </h1>
              <p className="mt-2 text-sm text-white/70">{user.name || user.email} · {user.role}</p>
            </div>
            <div className="flex items-center gap-3">
              <div ref={notificationRef} className="relative">
                <button
                  ref={notificationButtonRef}
                  type="button"
                  aria-label={`Enquiry notifications${notifications.unreadCount ? `, ${notifications.unreadCount} unread` : ''}`}
                  aria-expanded={openMenu === 'notifications'}
                  aria-controls={openMenu === 'notifications' ? 'enquiry-notifications' : undefined}
                  aria-haspopup="true"
                  onClick={toggleNotifications}
                  className={`relative flex h-10 items-center gap-2 rounded-full border px-3 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-200 ${
                    openMenu === 'notifications'
                      ? 'border-white/40 bg-white/15 text-white'
                      : 'border-white/25 text-white/90 hover:bg-white/10'
                  }`}
                >
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-5 w-5">
                    <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9ZM10 21h4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <span className="hidden sm:inline">Enquiries</span>
                  {notifications.unreadCount > 0 && (
                    <span className="absolute -right-2 -top-2 min-w-5 rounded-full bg-red-500 px-1.5 py-0.5 text-center text-[11px] font-bold leading-4 text-white shadow">
                      {notifications.unreadCount}
                    </span>
                  )}
                </button>
                <AnimatePresence>
                  {openMenu === 'notifications' && (
                    <motion.div
                      id="enquiry-notifications"
                      role="region"
                      aria-label="Recent enquiries"
                      initial={{ opacity: 0, y: -8, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -6, scale: 0.98 }}
                      transition={{ duration: 0.16, ease: 'easeOut' }}
                      className="absolute right-0 top-[calc(100%+0.65rem)] z-50 max-h-[min(70vh,32rem)] w-[min(22rem,calc(100vw-2rem))] overflow-y-auto rounded-xl border border-white/15 bg-[#10372e]/95 p-4 text-white shadow-2xl shadow-black/30 backdrop-blur-md"
                    >
                      <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-3">
                        <div>
                          <p className="text-xs font-bold tracking-[0.14em] text-amber-200 uppercase">Inbox</p>
                          <p className="mt-1 font-display text-lg">Recent enquiries</p>
                        </div>
                        <span className="rounded-full bg-white/10 px-2.5 py-1 text-xs font-semibold">{notifications.unreadCount} unread</span>
                      </div>
                      {notificationError && <p role="alert" className="mb-3 rounded-lg bg-red-500/15 p-2 text-sm text-red-100">{notificationError}</p>}
                      {notifications.latest.length === 0 ? (
                        <p className="py-5 text-center text-sm text-white/65">
                          {notificationsLoaded ? 'No enquiries yet.' : 'Loading enquiries…'}
                        </p>
                      ) : (
                        <ul className="divide-y divide-white/10">
                          {notifications.latest.map((enquiry) => {
                            const created = new Date(enquiry.createdAt);
                            const time = Number.isNaN(created.getTime()) ? '' : created.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
                            const context = enquiry.trip?.destination?.name || enquiry.trip?.title ||
                              enquiry.stay?.destination?.name || enquiry.stay?.name;
                            return (
                              <li key={enquiry._id} className="py-3 first:pt-1">
                                <div className="flex items-start justify-between gap-3">
                                  <p className="font-semibold">{enquiry.name}</p>
                                  {time && <time className="shrink-0 text-[11px] text-white/55">{time}</time>}
                                </div>
                                {context && <p className="mt-1 text-xs text-amber-200">{context}</p>}
                                <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-white/75">{enquiry.message || 'No message provided.'}</p>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                      <Link to="/admin/enquiries" onClick={() => setOpenMenu(null)}
                        className="mt-2 block rounded-lg bg-white/10 px-3 py-2.5 text-center text-sm font-semibold text-white transition hover:bg-white/15">
                        View all enquiries →
                      </Link>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              {notificationError && (
                <span role="alert" className="hidden text-xs text-red-100 lg:inline">Enquiry alerts unavailable</span>
              )}
              <Link to="/" className="rounded-full border border-white/30 px-4 py-2 text-sm font-medium text-white/90 transition hover:bg-white/10">
                View website
              </Link>
              <button onClick={logout} className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-leaf transition hover:bg-amber-100">
                Log out
              </button>
            </div>
          </div>

          <nav ref={navRef} aria-label="Admin sections" className="relative z-50 border-t border-white/15 bg-black/10 px-4 py-3 md:px-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <NavLink
                  to="/admin"
                  end
                  className={({ isActive }) =>
                    `rounded-full border px-3.5 py-2.5 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-200 ${
                      isActive
                        ? 'border-white/30 bg-white/15 text-white'
                        : 'border-white/15 bg-white/5 text-white/80 hover:border-white/25 hover:bg-white/10 hover:text-white'
                    }`}
                >
                  Overview
                </NavLink>
                {groups.map(([heading]) => {
                  const isOpen = openMenu === heading;
                  const groupId = heading.toLowerCase().replace(/[^a-z0-9]+/g, '-');
                  return (
                    <button
                      key={heading}
                      ref={(element) => { triggerRefs.current[heading] = element; }}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={isOpen ? `workspace-menu-${groupId}` : undefined}
                      aria-haspopup="true"
                      onClick={(event) => toggleGroup(heading, event)}
                      className={`flex items-center gap-2 rounded-full border px-3.5 py-2.5 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-200 ${
                        isOpen || activeGroup?.[0] === heading
                          ? 'border-white/30 bg-white/15 text-white'
                          : 'border-white/15 bg-white/5 text-white/80 hover:border-white/25 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      {heading}
                      <svg aria-hidden="true" viewBox="0 0 20 20" fill="none"
                        className={`h-4 w-4 shrink-0 text-amber-200 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}>
                        <path d="m5 7.5 5 5 5-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </button>
                  );
                })}
              </div>
              <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white/90">
                Current: {activeSection}
              </span>
            </div>
            <AnimatePresence>
              {activeGroup && (
                <motion.div
                  key={activeGroup[0]}
                  id={`workspace-menu-${activeGroup[0].toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
                  role="region"
                  aria-label={activeGroup[0]}
                  initial={{ opacity: 0, y: -8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.98 }}
                  transition={{ duration: 0.16, ease: 'easeOut' }}
                  style={{ ...dropdownPosition, transformOrigin: 'top left' }}
                  className="absolute z-50 w-[min(22rem,calc(100vw-2rem))] overflow-y-auto rounded-xl border border-white/15 bg-[#10372e]/95 p-3 text-white shadow-2xl shadow-black/30 backdrop-blur-md"
                >
                  <p className="mb-2 border-b border-white/10 px-2 pb-2 text-xs font-bold tracking-[0.14em] text-amber-200 uppercase">
                    {activeGroup[0]}
                  </p>
                  <div className="grid gap-1">
                    {activeGroup[1].map(([to, label]) => (
                      <NavLink
                        key={label}
                        end
                        to={`/admin/${to}`}
                        onClick={() => setOpenMenu(null)}
                        className={({ isActive }) =>
                          `flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-semibold transition ${
                            isActive ? 'bg-white/20 text-white shadow-sm' : 'text-white/75 hover:bg-white/10 hover:text-white'
                          }`}
                      >
                        {label}
                        <span aria-hidden="true" className="text-base opacity-50">→</span>
                      </NavLink>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </nav>
        </header>
        <main className="min-h-[50vh]">
          <Outlet context={{ unreadCount: notifications.unreadCount, notificationsLoaded }} />
        </main>
      </div>
    </div>
  );
}
