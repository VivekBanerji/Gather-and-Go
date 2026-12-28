import { useParams } from 'react-router-dom';
import { useFetch } from '../../api';
import Status from '../../components/Status.jsx';
import TripJourney from '../../components/animations/TripJourney.jsx';
import EnquiryForm from '../../components/forms/EnquiryForm.jsx';
import BookingModal from '../../components/forms/BookingModal.jsx';
import Gallery from './Gallery.jsx';
import { useEffect } from 'react';
import { getTripSchedule, tripScheduleClasses } from '../../tripSchedule.js';

export default function TripDetail() {
  const { slug } = useParams();
  const { data: trip, loading, error } = useFetch(`/trips/${encodeURIComponent(slug)}`);
  useEffect(() => { if (trip) document.title = `${trip.title} | Gather&Go`; }, [trip]);
  if (!trip) return <Status loading={loading} error={error} />;
  return (
    <article className="space-y-10">
      {trip.coverImage && <img src={trip.coverImage} alt="" className="max-h-[34rem] w-full rounded-[2rem] object-cover shadow-lg" />}
      <section className="grid gap-8 md:grid-cols-[1fr_auto] md:items-start">
        <div>
          <p className="text-sm font-semibold tracking-[0.18em] text-sun uppercase">Go a little further</p>
          <h1 className="mt-2 text-4xl font-semibold text-leaf md:text-5xl">{trip.title}</h1>
          <p className="mt-3">
            <span className={`inline-flex rounded-full px-3 py-1 text-sm font-semibold ${tripScheduleClasses[getTripSchedule(trip).kind]}`}>
              {getTripSchedule(trip).label}
            </span>
          </p>
          <p className="mt-4 max-w-3xl whitespace-pre-line text-lg leading-relaxed text-stone-600">{trip.summary}</p>
        </div>
        <div className="rounded-3xl bg-white p-6 shadow-sm md:min-w-64">
          <p className="text-sm text-stone-500">Price per guest</p>
          <p className="mt-1 font-display text-3xl text-leaf">
            {trip.price != null ? `₹${trip.price.toLocaleString('en-IN')}` : 'On request'}
          </p>
          <div className="mt-5"><BookingModal listing={trip} listingType="trip" /></div>
        </div>
      </section>

      <section className="rounded-3xl border border-leaf/10 bg-white p-6 md:p-8">
        <h2 className="font-display text-3xl text-leaf">Choose your pace</h2>
        {trip.slots?.length ? (
          <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {trip.slots.map((slot) => (
              <li key={slot._id} className="rounded-2xl bg-mist p-4">
                <p className="font-semibold text-leaf">{slot.slotName}</p>
                <p className="mt-1 text-sm text-stone-600">
                  {new Date(slot.startDate).toLocaleDateString('en-IN')} – {new Date(slot.endDate).toLocaleDateString('en-IN')}
                </p>
                <p className="mt-2 text-sm text-sun">{slot.availableSeats} spaces available</p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-stone-600">No scheduled slots yet. You can still request a booking and choose a slot later.</p>
        )}
      </section>

      {trip.journey.length > 0 && <section><h2 className="mb-4 font-display text-3xl text-leaf">The journey</h2><TripJourney stops={trip.journey} /></section>}

      {trip.itinerary.map((d) => (
        <div key={d._id} className="rounded-2xl bg-white p-5 shadow-sm">
          <h3 className="font-semibold text-leaf">Day {d.day}: {d.title}</h3>
          <p className="mt-2 whitespace-pre-line text-stone-600">{d.details}</p>
        </div>
      ))}
      <Gallery items={trip.gallery} />
      <section className="rounded-3xl bg-leaf p-6 text-white md:p-8">
        <h2 className="font-display text-3xl">Have a question before you go?</h2>
        <p className="mt-2 text-white/75">Send us a note and we’ll help with the details.</p>
        <div className="mt-5 max-w-md"><EnquiryForm trip={trip._id} /></div>
      </section>
    </article>
  );
}
