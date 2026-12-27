import { useState } from 'react';
import { api, errorText, useFetch } from '../../api';
import Status from '../../components/Status.jsx';

const dateInput = (date) => date ? new Date(date).toISOString().slice(0, 10) : '';

function ListingSlots({ listing, instructors, onSaved }) {
  const [slots, setSlots] = useState(() => (listing.slots || []).map((slot) => ({
    _id: slot._id,
    slotName: slot.slotName,
    startDate: dateInput(slot.startDate),
    endDate: dateInput(slot.endDate),
    capacity: slot.capacity,
    assignedInstructor: slot.assignedInstructor?._id || slot.assignedInstructor || '',
    bookedCount: slot.bookedCount || 0,
  })));
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  const update = (index, key, value) =>
    setSlots((current) => current.map((slot, i) => i === index ? { ...slot, [key]: value } : slot));

  const save = async () => {
    setBusy(true);
    setNote('');
    try {
      await api.put(`/listings/${listing.type}/${listing._id}/slots`, { slots });
      setNote('Slots saved.');
      onSaved();
    } catch (error) {
      setNote(errorText(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <article className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm md:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold tracking-widest text-sun uppercase">{listing.type}</p>
          <h3 className="mt-1 text-xl font-semibold text-leaf">{listing.title}</h3>
          {listing.summary && <p className="mt-1 line-clamp-2 text-sm text-stone-500">{listing.summary}</p>}
        </div>
        <button type="button" className="rounded-full bg-mist px-4 py-2 text-sm font-medium text-leaf hover:bg-leaf/10"
          onClick={() => setSlots((current) => [...current, {
            slotName: '', startDate: '', endDate: '', capacity: 1, bookedCount: 0, assignedInstructor: '',
          }])}>
          + Add slot
        </button>
      </div>

      {slots.length === 0 && <p className="mt-5 rounded-2xl bg-mist p-4 text-sm text-stone-500">No dates added. Guests can register without a preferred slot.</p>}
      <div className="mt-4 grid gap-3">
        {slots.map((slot, index) => (
          <fieldset key={slot._id || `new-${index}`} className="grid gap-3 rounded-2xl bg-mist/70 p-4 md:grid-cols-2 xl:grid-cols-5">
            <label className="grid gap-1 text-sm font-medium">Slot name
              <input value={slot.slotName} required maxLength={120} onChange={(e) => update(index, 'slotName', e.target.value)} />
            </label>
            <label className="grid gap-1 text-sm font-medium">Start date
              <input type="date" value={slot.startDate} required onChange={(e) => update(index, 'startDate', e.target.value)} />
            </label>
            <label className="grid gap-1 text-sm font-medium">End date
              <input type="date" value={slot.endDate} required onChange={(e) => update(index, 'endDate', e.target.value)} />
            </label>
            <label className="grid gap-1 text-sm font-medium">Capacity
              <input type="number" min={Math.max(1, slot.bookedCount)} max="500" value={slot.capacity} required onChange={(e) => update(index, 'capacity', Number(e.target.value))} />
            </label>
            <label className="grid gap-1 text-sm font-medium">Instructor
              <select value={slot.assignedInstructor} onChange={(e) => update(index, 'assignedInstructor', e.target.value)}>
                <option value="">Unassigned</option>
                {instructors.map((instructor) => (
                  <option key={instructor._id} value={instructor._id} disabled={!instructor.isActive && instructor._id !== slot.assignedInstructor}>
                    {instructor.name}{instructor.isActive ? '' : ' (inactive)'}
                  </option>
                ))}
              </select>
            </label>
            <div className="flex items-center justify-between gap-3 text-xs text-stone-500 md:col-span-2 xl:col-span-5">
              <span>{slot.bookedCount} of {slot.capacity} spaces reserved</span>
              <button type="button" className="font-medium text-red-700 hover:underline"
                onClick={() => setSlots((current) => current.filter((_, i) => i !== index))}>
                Remove slot
              </button>
            </div>
          </fieldset>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-stone-100 pt-4">
        <button type="button" className="btn" disabled={busy} onClick={save}>{busy ? 'Saving…' : 'Save slots'}</button>
        {note && <p role="status" className="text-sm text-stone-600">{note}</p>}
      </div>
    </article>
  );
}

export default function SlotsManager() {
  const { data: listings, loading, error, reload } = useFetch('/listings/slots');
  const { data: instructors, loading: instructorsLoading, error: instructorsError } = useFetch('/staff/instructors');
  if (!listings) return <Status loading={loading} error={error} />;
  if (!instructors) return <Status loading={instructorsLoading} error={instructorsError} />;

  return (
    <section>
      <div className="mb-6">
        <p className="text-sm font-semibold tracking-[0.18em] text-sun uppercase">Schedule &amp; people</p>
        <h2 className="mt-1 font-display text-4xl text-leaf">Slots &amp; instructors</h2>
        <p className="mt-2 text-stone-600">Set dates and capacity, then assign an instructor. Guests can also request a slot later.</p>
      </div>
      <div className="grid gap-4">
        {listings.map((listing) => (
          <ListingSlots key={`${listing.type}-${listing._id}`} listing={listing} instructors={instructors} onSaved={reload} />
        ))}
      </div>
    </section>
  );
}
