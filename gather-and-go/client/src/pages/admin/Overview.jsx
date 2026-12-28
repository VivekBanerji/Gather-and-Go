import { useEffect } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { useFetch } from '../../api';
import Status from '../../components/Status.jsx';
import { getTripSchedule, tripScheduleClasses } from '../../tripSchedule.js';

const statCards = [
  { key: 'totalEnquiries', label: 'Total enquiries', to: '/admin/enquiries', detail: 'View messages' },
  { key: 'unreadEnquiries', label: 'Unread enquiries', to: '/admin/enquiries', detail: 'Review new messages' },
  { key: 'upcomingTrips', label: 'Upcoming trips', to: '/admin/trips', detail: 'Manage trips' },
  { key: 'uploadedStays', label: 'Stays uploaded', to: '/admin/stays', detail: 'Manage stays' },
  { key: 'confirmedReservations', label: 'Confirmed reservations', to: '/admin/reservations', detail: 'View reservations' },
];

const statusClass = (status) => ({
  'Fully booked': 'bg-red-50 text-red-700',
  'Partially booked': 'bg-amber-100 text-amber-800',
  Scheduled: 'bg-leaf/10 text-leaf',
  Expected: 'bg-amber-100 text-amber-800',
  'Coming Soon': 'bg-stone-100 text-stone-600',
}[status] || 'bg-stone-100 text-stone-600');

export default function Overview() {
  const { data, loading, error, reload } = useFetch('/admin/overview');
  const { unreadCount, notificationsLoaded } = useOutletContext();
  useEffect(() => {
    const interval = window.setInterval(reload, 15000);
    return () => window.clearInterval(interval);
  }, [reload]);
  if (!data) return <Status loading={loading} error={error} />;

  const stats = {
    ...data.stats,
    unreadEnquiries: notificationsLoaded ? unreadCount : data.stats.unreadEnquiries,
  };

  return (
    <section className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold tracking-[0.18em] text-sun uppercase">Workspace snapshot</p>
          <h2 className="mt-1 font-display text-4xl text-leaf">Overview</h2>
          <p className="mt-2 text-stone-600">A quick look at enquiries, reservations, and upcoming trips and stays.</p>
        </div>
        <button type="button" onClick={reload}
          className="rounded-full border border-leaf/15 bg-white px-4 py-2 text-sm font-semibold text-leaf shadow-sm transition hover:bg-leaf/5">
          Refresh
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {statCards.map((card) => (
          <Link key={card.key} to={card.to}
            className="group rounded-3xl border border-leaf/10 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg">
            <p className="text-sm font-medium text-stone-500">{card.label}</p>
            <p className="mt-3 font-display text-4xl text-leaf">{stats[card.key] ?? 0}</p>
            <p className="mt-4 text-sm font-semibold text-sun">{card.detail} <span aria-hidden="true">→</span></p>
          </Link>
        ))}
      </div>

      <section className="overflow-hidden rounded-3xl border border-leaf/10 bg-white shadow-sm">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-stone-100 px-5 py-5 md:px-7">
          <div>
            <p className="text-xs font-semibold tracking-[0.16em] text-sun uppercase">The road ahead</p>
            <h3 className="mt-1 font-display text-2xl text-leaf">Upcoming Trips &amp; Stays</h3>
          </div>
          <div className="flex gap-4 text-sm font-semibold text-leaf">
            <Link to="/admin/trips" className="hover:underline">Trips →</Link>
            <Link to="/admin/stays" className="hover:underline">Stays →</Link>
          </div>
        </div>

        {data.upcomingItems.length === 0 ? (
          <p className="px-5 py-10 text-center text-stone-500 md:px-7">No published trips or stays yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="bg-mist/70 text-xs font-semibold tracking-wide text-stone-500 uppercase">
                <tr>
                  <th className="px-4 py-3 md:px-6">Type</th>
                  <th className="px-4 py-3">Trip / stay</th>
                  <th className="px-4 py-3">Destination</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Bookings</th>
                  <th className="px-4 py-3">People</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-5 py-3 md:px-7"><span className="sr-only">Manage</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {data.upcomingItems.map((item) => {
                  const schedule = item.type === 'Stay' && !item.startDate
                    ? { label: 'No dates listed', kind: 'coming_soon' }
                    : getTripSchedule(item);
                  return (
                    <tr key={`${item.listingType}-${item.id}`} className="text-stone-700">
                      <td className="px-4 py-4 text-xs font-semibold uppercase text-stone-500 md:px-6">{item.type}</td>
                      <td className="px-4 py-4 font-semibold text-leaf">{item.title}</td>
                      <td className="px-4 py-4">{item.destination}</td>
                      <td className="px-4 py-4">
                        <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${statusClass(item.status)}`}>{item.status}</span>
                      </td>
                      <td className="px-4 py-4">{item.bookingCount}</td>
                      <td className="px-4 py-4">{item.guestCount}</td>
                      <td className="px-4 py-4">
                        <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${tripScheduleClasses[schedule.kind]}`}>{schedule.label}</span>
                      </td>
                      <td className="px-5 py-4 text-right md:px-7">
                        <Link to={`/admin/${item.listingType === 'stay' ? 'stays' : 'trips'}`} className="whitespace-nowrap font-semibold text-sun hover:underline">View →</Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </section>
  );
}
