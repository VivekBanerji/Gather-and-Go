import { useParams } from 'react-router-dom';
import { useFetch } from '../../api';
import BookingModal from '../../components/forms/BookingModal.jsx';
import EnquiryForm from '../../components/forms/EnquiryForm.jsx';
import Status from '../../components/Status.jsx';

export default function StayDetail() {
  const { slug } = useParams();
  const { data: stay, loading, error } = useFetch(`/stays/${encodeURIComponent(slug)}`);
  if (!stay) return <Status loading={loading} error={error} />;

  return (
    <article className="space-y-10">
      {stay.coverImage && <img src={stay.coverImage} alt="" className="max-h-[34rem] w-full rounded-md object-cover" />}
      <section className="grid gap-8 md:grid-cols-[1fr_auto] md:items-start">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.16em] text-sun uppercase">{stay.kind || 'Stay'} · Find your pause</p>
          <h1 className="mt-2 text-4xl font-semibold text-leaf md:text-5xl">{stay.name}</h1>
          <p className="mt-4 max-w-3xl text-lg leading-relaxed text-muted">{stay.description || stay.summary}</p>
        </div>
        <div className="rounded-3xl bg-white p-6 shadow-sm md:min-w-64">
          <p className="text-sm text-muted">Price per guest</p>
          <p className="mt-1 font-display text-3xl text-leaf">
            {stay.price != null ? `₹${stay.price.toLocaleString('en-IN')}` : 'On request'}
          </p>
          <div className="mt-5"><BookingModal listing={stay} listingType="stay" /></div>
        </div>
      </section>

      <section className="rounded-3xl border border-leaf/10 bg-white p-6 md:p-8">
        <h2 className="font-display text-3xl text-leaf">Stay dates</h2>
        {stay.slots?.length ? (
          <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {stay.slots.map((slot) => (
              <li key={slot._id} className="rounded-2xl bg-mist p-4">
                <p className="font-semibold text-leaf">{slot.slotName}</p>
                <p className="mt-1 text-sm text-muted">
                  {new Date(slot.startDate).toLocaleDateString('en-IN')} – {new Date(slot.endDate).toLocaleDateString('en-IN')}
                </p>
                <p className="mt-2 text-sm text-sun">{slot.availableSeats} spaces available</p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-muted">No dates are listed yet. Request a booking and the team can assign a slot later.</p>
        )}
      </section>

      <section className="rounded-[28px] border border-white/15 bg-forest p-6 text-cream shadow-[0_12px_40px_rgba(11,61,40,0.18)] ring-1 ring-inset ring-white/10 sm:p-8 lg:p-10">
        <p className="text-[11px] font-semibold tracking-[0.16em] text-sand uppercase">Questions about this stay?</p>
        <h2 className="mt-2 font-display text-3xl text-cream">Send an enquiry</h2>
        <div className="mt-5"><EnquiryForm stay={stay._id} /></div>
      </section>
    </article>
  );
}
