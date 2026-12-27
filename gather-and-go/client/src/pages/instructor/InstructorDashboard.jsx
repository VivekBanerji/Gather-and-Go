import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { useFetch } from '../../api';
import Status from '../../components/Status.jsx';

const date = (value) => new Date(value).toLocaleDateString('en-IN', {
  day: 'numeric', month: 'short', year: 'numeric',
});

export default function InstructorDashboard() {
  const { user, logout } = useAuth();
  const { data, loading, error } = useFetch('/instructor/assignments');
  if (!data) return <Status loading={loading} error={error} />;

  return (
    <main className="min-h-screen bg-mist px-4 py-6 md:px-8 md:py-10">
      <div className="mx-auto max-w-5xl">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-linear-to-r from-[#0d3328] to-leaf px-6 py-6 text-white shadow-lg md:px-8">
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] text-amber-200 uppercase">Instructor portal</p>
            <h1 className="mt-1 font-display text-3xl md:text-4xl">Welcome, {user.name}</h1>
          </div>
          <button onClick={logout} className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-leaf hover:bg-amber-100">Log out</button>
        </header>

        <div className="mb-5">
          <p className="text-sm font-semibold tracking-[0.18em] text-sun uppercase">Your schedule</p>
          <h2 className="mt-1 font-display text-3xl text-leaf">Assigned trips &amp; slots</h2>
        </div>
        {data.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-leaf/25 bg-white px-6 py-14 text-center">
            <p className="font-display text-2xl text-leaf">No trips assigned yet.</p>
            <p className="mt-2 text-stone-500">Your scheduled trips will show here.</p>
          </div>
        ) : (
          <div className="grid gap-5">
            {data.map((assignment) => (
              <article key={`${assignment.type}-${assignment.slot.id}`} className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm md:p-7">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold tracking-widest text-sun uppercase">{assignment.type}</p>
                    <h3 className="mt-1 font-display text-3xl text-leaf">{assignment.title}</h3>
                    <p className="mt-2 text-stone-600">{[assignment.kind, assignment.destination, assignment.summary || assignment.description].filter(Boolean).join(' · ')}</p>
                  </div>
                  <div className="rounded-2xl bg-mist px-4 py-3 text-sm">
                    <p className="font-semibold text-leaf">{assignment.slot.slotName}</p>
                    <p className="mt-1 text-stone-600">{date(assignment.slot.startDate)} – {date(assignment.slot.endDate)}</p>
                  </div>
                </div>

                {assignment.itinerary?.length > 0 && (
                  <section className="mt-6 border-t border-stone-100 pt-5">
                    <h4 className="font-semibold text-leaf">Itinerary</h4>
                    <ol className="mt-3 grid gap-2 sm:grid-cols-2">
                      {assignment.itinerary.map((day) => (
                        <li key={day._id} className="rounded-2xl bg-mist/70 p-4">
                          <p className="font-medium">Day {day.day}: {day.title}</p>
                          {day.details && <p className="mt-1 whitespace-pre-line text-sm text-stone-600">{day.details}</p>}
                        </li>
                      ))}
                    </ol>
                  </section>
                )}

                <section className="mt-6 border-t border-stone-100 pt-5">
                  <h4 className="font-semibold text-leaf">Tourist roster · {assignment.bookings.reduce((count, item) => count + item.guests, 0)} guests</h4>
                  {assignment.bookings.length === 0 ? (
                    <p className="mt-3 text-sm text-stone-500">No registrations for this slot yet.</p>
                  ) : (
                    <ul className="mt-3 grid gap-3 md:grid-cols-2">
                      {assignment.bookings.map((booking, index) => (
                        <li key={`${booking.phone}-${index}`} className="rounded-2xl bg-mist/70 p-4">
                          <p className="font-semibold text-leaf">{booking.customerName}</p>
                          <p className="mt-1 text-sm"><a className="text-sun hover:underline" href={`tel:${booking.phone}`}>{booking.phone}</a></p>
                          {booking.email && <p className="text-sm text-stone-500">{booking.email}</p>}
                          {booking.tourists.map((tourist, touristIndex) => (
                            <div key={`${tourist.name}-${touristIndex}`} className="mt-3 border-t border-stone-200 pt-3 text-sm">
                              <p className="font-medium">{tourist.name}{tourist.age != null ? ` · ${tourist.age}` : ''}</p>
                              {tourist.phone && <p className="text-stone-600">{tourist.phone}</p>}
                              {tourist.emergencyContact && <p className="mt-1 text-stone-600">Emergency: {tourist.emergencyContact}</p>}
                              {tourist.emergencyNotes && <p className="mt-1 text-stone-500">{tourist.emergencyNotes}</p>}
                            </div>
                          ))}
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              </article>
            ))}
          </div>
        )}
        <Link to="/" className="mt-8 inline-block text-sm font-medium text-leaf hover:underline">← Gather&amp;Go site</Link>
      </div>
    </main>
  );
}
