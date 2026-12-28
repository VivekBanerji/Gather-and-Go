import { useMemo, useState } from 'react';
import { api, errorText, useFetch } from '../../api';
import MediaUploader from '../../components/forms/MediaUploader.jsx';
import PrivateProof from '../../components/forms/PrivateProof.jsx';
import Status from '../../components/Status.jsx';

const money = (amount) => `₹${Number(amount || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
const listingName = (booking) => booking.listingId?.title || booking.listingId?.name || 'Unavailable listing';

function RosterEditor({ booking, onClose, onSaved }) {
  const [tourists, setTourists] = useState(() => (booking.tourists || []).map((tourist) => ({ ...tourist })));
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  const update = (index, key, value) =>
    setTourists((current) => current.map((tourist, i) => i === index ? { ...tourist, [key]: value } : tourist));

  const save = async (event) => {
    event.preventDefault();
    setBusy(true);
    try {
      await api.put(`/bookings/${booking._id}/tourists`, { tourists });
      onSaved();
      onClose();
    } catch (error) {
      setNote(errorText(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="roster-title"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4">
      <form onSubmit={save} className="my-auto max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-mist p-5 shadow-2xl md:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-semibold tracking-widest text-sun uppercase">Guest details</p>
            <h2 id="roster-title" className="mt-1 font-display text-3xl text-leaf">{booking.customerName} · {booking.guests} guests</h2>
          </div>
          <button type="button" className="rounded-full bg-white px-3 py-1 text-lg" onClick={onClose} aria-label="Close guest details">×</button>
        </div>
        <div className="mt-5 grid gap-4">
          {tourists.map((tourist, index) => (
            <fieldset key={tourist._id || index} className="grid gap-3 rounded-2xl border border-stone-200 bg-white p-4 md:grid-cols-2">
              <legend className="px-2 text-sm font-semibold text-leaf">Guest {index + 1}</legend>
              <label className="grid gap-1 text-sm font-medium">Name
                <input value={tourist.name || ''} required maxLength={120} onChange={(e) => update(index, 'name', e.target.value)} />
              </label>
              <label className="grid gap-1 text-sm font-medium">Phone
                <input value={tourist.phone || ''} maxLength={30} onChange={(e) => update(index, 'phone', e.target.value)} />
              </label>
              <label className="grid gap-1 text-sm font-medium">Email
                <input type="email" value={tourist.email || ''} maxLength={150} onChange={(e) => update(index, 'email', e.target.value)} />
              </label>
              <label className="grid gap-1 text-sm font-medium">Age
                <input type="number" min="0" max="120" value={tourist.age ?? ''} onChange={(e) => update(index, 'age', e.target.value === '' ? '' : Number(e.target.value))} />
              </label>
              <label className="grid gap-1 text-sm font-medium">Gender
                <select value={tourist.gender || ''} onChange={(e) => update(index, 'gender', e.target.value)}>
                  <option value="">Not specified</option>
                  <option value="female">Female</option>
                  <option value="male">Male</option>
                  <option value="non_binary">Non-binary</option>
                  <option value="prefer_not_to_say">Prefer not to say</option>
                </select>
              </label>
              <label className="grid gap-1 text-sm font-medium">Emergency contact
                <input value={tourist.emergencyContact || ''} maxLength={200} onChange={(e) => update(index, 'emergencyContact', e.target.value)} />
              </label>
              <label className="grid gap-1 text-sm font-medium md:col-span-2">Emergency notes
                <textarea rows="2" value={tourist.emergencyNotes || ''} maxLength={1000} onChange={(e) => update(index, 'emergencyNotes', e.target.value)} />
              </label>
              <div className="grid gap-2 text-sm md:col-span-2">
                <p className="font-medium">Private ID proof</p>
                <MediaUploader privateOnly onUploaded={(media) => update(index, 'idProofUrl', media.url)} />
                {tourist.idProofUrl && <PrivateProof url={tourist.idProofUrl} />}
              </div>
              <button type="button" className="justify-self-start text-sm font-medium text-red-700 hover:underline md:col-span-2"
                onClick={() => setTourists((current) => current.filter((_, i) => i !== index))}>
                Remove guest
              </button>
            </fieldset>
          ))}
          {tourists.length < booking.guests && (
            <button type="button" className="justify-self-start rounded-full border border-leaf/20 px-4 py-2 text-sm font-medium text-leaf hover:bg-white"
              onClick={() => setTourists((current) => [...current, { name: '' }])}>
              + Add guest
            </button>
          )}
        </div>
        {note && <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{note}</p>}
        <div className="mt-5 flex flex-wrap gap-3 border-t border-stone-200 pt-4">
          <button className="btn" disabled={busy}>{busy ? 'Saving…' : 'Save guest details'}</button>
          <button type="button" className="rounded-full px-5 py-3 text-sm font-medium text-stone-600 hover:bg-white" onClick={onClose}>Cancel</button>
        </div>
      </form>
    </div>
  );
}

function ManualBookingForm({ onClose, onCreated }) {
  const [listingType, setListingType] = useState('trip');
  const [bookingType, setBookingType] = useState('full');
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const { data: trips, loading: tripsLoading, error: tripsError } = useFetch('/trips');
  const { data: stays, loading: staysLoading, error: staysError } = useFetch('/stays');
  const options = listingType === 'trip' ? trips || [] : stays || [];

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setNote('');
    const form = Object.fromEntries(new FormData(event.currentTarget));
    try {
      await api.post('/bookings/admin', {
        ...form, listingType, guests: Number(form.guests), slotId: form.slotId || undefined, bookingType,
      });
      onCreated();
      onClose();
    } catch (error) {
      setNote(errorText(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="offline-booking-title"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4">
      <form onSubmit={submit} className="my-auto grid w-full max-w-xl gap-4 rounded-3xl bg-mist p-6 shadow-2xl">
        <div className="flex items-start justify-between">
          <div><p className="text-sm font-semibold tracking-widest text-sun uppercase">Walk-in / offline</p><h2 id="offline-booking-title" className="font-display text-3xl text-leaf">Add registration</h2></div>
          <button type="button" className="rounded-full bg-white px-3 py-1 text-lg" onClick={onClose} aria-label="Close registration form">×</button>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1 text-sm font-medium">Listing type
            <select value={listingType} onChange={(e) => setListingType(e.target.value)}>
              <option value="trip">Trip</option><option value="stay">Stay</option>
            </select>
          </label>
          <label className="grid gap-1 text-sm font-medium">Trip / stay
            <select name="listingId" required>
              <option value="">Choose…</option>
              {options.map((listing) => <option key={listing._id} value={listing._id}>{listing.title || listing.name}</option>)}
            </select>
          </label>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1 text-sm font-medium">Customer name<input name="customerName" required /></label>
          <label className="grid gap-1 text-sm font-medium">Phone<input name="phone" type="tel" required /></label>
        </div>
        {(!trips || !stays) && <Status loading={tripsLoading || staysLoading} error={tripsError || staysError} />}
        <label className="grid gap-1 text-sm font-medium">Email<input name="email" type="email" required /></label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1 text-sm font-medium">Guests<input name="guests" type="number" min="1" max="50" defaultValue="1" required /></label>
          <label className="grid gap-1 text-sm font-medium">Booking option
            <select value={bookingType} onChange={(e) => setBookingType(e.target.value)}>
              <option value="full">Full payment</option><option value="reservation_1_3">Reserve with 1/3</option>
            </select>
          </label>
        </div>
        {note && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{note}</p>}
        <div className="flex flex-wrap gap-3">
          <button className="btn" disabled={busy}>{busy ? 'Adding…' : 'Create registration'}</button>
          <button type="button" className="rounded-full px-5 py-3 text-sm font-medium text-stone-600 hover:bg-white" onClick={onClose}>Cancel</button>
        </div>
      </form>
    </div>
  );
}

export function Bookings({ reservationsOnly = false }) {
  const [listingId, setListingId] = useState('');
  const [paymentStatus, setPaymentStatus] = useState('');
  const [slotId, setSlotId] = useState('');
  const [search, setSearch] = useState('');
  const [note, setNote] = useState('');
  const [showManualForm, setShowManualForm] = useState(false);
  const [roster, setRoster] = useState(null);
  const params = new URLSearchParams();
  if (reservationsOnly) params.set('bookingType', 'reservation_1_3');
  if (listingId) params.set('listingId', listingId);
  if (paymentStatus) params.set('paymentStatus', paymentStatus);
  if (slotId) params.set('slotId', slotId);
  if (search.trim()) params.set('q', search.trim());
  const url = useMemo(() => `/bookings${params.size ? `?${params}` : ''}`, [
    reservationsOnly, listingId, paymentStatus, slotId, search,
  ]);
  const { data, loading, error, reload } = useFetch(url);
  const { data: managedListings, error: managedListingsError } = useFetch('/listings/slots');

  const update = async (id, path, body) => {
    try {
      await api.put(`/bookings/${id}/${path}`, body);
      setNote('Booking updated.');
      reload();
    } catch (err) {
      setNote(errorText(err));
    }
  };

  if (!data) return <Status loading={loading} error={error} />;

  return (
    <section>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold tracking-[0.18em] text-sun uppercase">{reservationsOnly ? '1/3 deposit bookings' : 'Payment & registration tracking'}</p>
          <h2 className="mt-1 font-display text-4xl text-leaf">{reservationsOnly ? 'Reservations' : 'Registrations'}</h2>
        </div>
        {!reservationsOnly && <button className="btn" onClick={() => setShowManualForm(true)}>+ Add offline registration</button>}
      </div>
      <div className="mb-5 grid gap-3 rounded-3xl border border-stone-200 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-4">
        <input aria-label="Search registrations" placeholder="Search name, phone or email" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select aria-label="Filter by trip or stay" value={listingId} onChange={(e) => setListingId(e.target.value)}>
          <option value="">All trips &amp; stays</option>
          {(managedListings || []).map((listing) => <option key={listing._id} value={listing._id}>{listing.type}: {listing.title}</option>)}
        </select>
        <select aria-label="Filter by payment status" value={paymentStatus} onChange={(e) => setPaymentStatus(e.target.value)}>
          <option value="">All payment states</option><option value="pending">Pending</option><option value="partial">Partial</option><option value="paid">Paid</option>
        </select>
        <select aria-label="Filter by slot" value={slotId} onChange={(e) => setSlotId(e.target.value)}>
          <option value="">All slots</option>
          {(managedListings || []).flatMap((listing) => (listing.slots || []).map((slot) => (
            <option key={`${listing._id}-${slot._id}`} value={slot._id}>{listing.title} · {slot.slotName}</option>
          )))}
        </select>
      </div>
      {managedListingsError && <p role="alert" className="mb-4 text-sm text-red-700">{managedListingsError}</p>}
      {note && <p role="status" className="mb-4 rounded-2xl bg-white px-4 py-3 text-sm text-leaf shadow-sm">{note}</p>}
      {data.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-leaf/25 bg-white px-6 py-14 text-center">
          <p className="font-display text-2xl text-leaf">{reservationsOnly ? 'No reservations match these filters.' : 'No registrations match these filters.'}</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-3xl border border-stone-200 bg-white shadow-sm">
          <table className="w-full min-w-[1050px] border-collapse text-left text-sm">
            <thead className="bg-leaf text-white">
              <tr>{['Guest', 'Trip / stay', 'Slot', 'Amount', 'Payment', 'Actions'].map((head) => <th key={head} className="px-4 py-3 font-semibold">{head}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {data.map((booking) => (
                <tr key={booking._id} className="align-top hover:bg-mist/50">
                  <td className="px-4 py-4">
                    <p className="font-semibold text-leaf">{booking.customerName}</p>
                    <a className="mt-1 block text-sun hover:underline" href={`tel:${booking.phone}`}>{booking.phone}</a>
                    <a className="text-xs text-stone-500 hover:underline" href={`mailto:${booking.email}`}>{booking.email}</a>
                    <p className="mt-1 text-xs text-stone-400">{booking.guests} guests · {booking.addedBy}</p>
                  </td>
                  <td className="px-4 py-4">
                    <p className="font-medium">{listingName(booking)}</p>
                    <p className="mt-1 text-xs capitalize text-stone-500">{booking.listingType} · {booking.bookingType === 'reservation_1_3' ? '1/3 reservation' : 'full payment'}</p>
                  </td>
                  <td className="px-4 py-4">
                    <select aria-label={`Slot for ${booking.customerName}`} className="max-w-56"
                      value={booking.slotId || ''} disabled={booking.bookingStatus === 'cancelled'}
                      onChange={(e) => update(booking._id, 'slot', { slotId: e.target.value || null })}>
                      <option value="">Slot unassigned</option>
                      {(booking.listingId?.slots || []).map((slot) => (
                        <option key={slot._id} value={slot._id}>{slot.slotName} · {new Date(slot.startDate).toLocaleDateString('en-IN')}</option>
                      ))}
                    </select>
                    <p className="mt-1 text-xs capitalize text-stone-500">{booking.bookingStatus}</p>
                  </td>
                  <td className="px-4 py-4">
                    <p>Total {money(booking.totalAmount)}</p>
                    <p className="mt-1 text-leaf">Paid {money(booking.paidAmount)}</p>
                    <p className="mt-1 text-sun">Balance {money(booking.balanceAmount)}</p>
                    {booking.bookingType === 'reservation_1_3' && <p className="mt-1 text-xs text-stone-500">Deposit due {money(booking.depositAmount)}</p>}
                  </td>
                  <td className="px-4 py-4">
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                      booking.paymentStatus === 'paid' ? 'bg-leaf/10 text-leaf' :
                        booking.paymentStatus === 'partial' ? 'bg-amber-100 text-amber-800' : 'bg-sun/10 text-sun'
                    }`}>{booking.paymentStatus}</span>
                    <p className="mt-2 text-xs text-stone-500">
                      Method: {booking.paymentMethod === 'qr' ? 'QR / UPI' : 'Offline'}
                    </p>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex flex-col items-start gap-2">
                      <button className="font-medium text-leaf underline" onClick={() => setRoster(booking)}>Manage guests</button>
                      {booking.paymentStatus === 'pending' && booking.bookingType === 'reservation_1_3' && (
                        <button className="font-medium text-sun underline" onClick={() => update(booking._id, 'payment', { action: 'confirm_deposit' })}>Confirm deposit</button>
                      )}
                      {booking.paymentStatus === 'pending' && booking.bookingType === 'full' && (
                        <button className="font-medium text-sun underline" onClick={() => update(booking._id, 'payment', { action: 'confirm_full' })}>Confirm full payment</button>
                      )}
                      {booking.paymentStatus === 'partial' && (
                        <button className="font-medium text-sun underline" onClick={() => update(booking._id, 'payment', { action: 'mark_balance_paid' })}>Mark balance paid</button>
                      )}
                      {booking.bookingStatus !== 'cancelled' && (
                        <button className="text-xs text-red-700 underline" onClick={() => update(booking._id, 'status', { status: 'cancelled' })}>Cancel &amp; release slot</button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {showManualForm && <ManualBookingForm onClose={() => setShowManualForm(false)} onCreated={reload} />}
      {roster && <RosterEditor key={roster._id} booking={roster} onClose={() => setRoster(null)} onSaved={reload} />}
    </section>
  );
}

export const Reservations = () => <Bookings reservationsOnly />;

export function Tourists() {
  const { data, loading, error, reload } = useFetch('/bookings');
  const [booking, setBooking] = useState(null);
  if (!data) return <Status loading={loading} error={error} />;

  return (
    <section>
      <div className="mb-6"><p className="text-sm font-semibold tracking-[0.18em] text-sun uppercase">Guest directory</p><h2 className="mt-1 font-display text-4xl text-leaf">Tourists</h2></div>
      {data.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-leaf/25 bg-white px-6 py-14 text-center text-stone-500">Tourist profiles appear when a registration is received.</div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {data.map((item) => (
            <article key={item._id} className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div><h3 className="font-semibold text-leaf">{item.customerName}</h3><p className="mt-1 text-sm text-stone-500">{listingName(item)} · {item.guests} guests</p></div>
                <button className="rounded-full bg-mist px-4 py-2 text-sm font-medium text-leaf hover:bg-leaf/10" onClick={() => setBooking(item)}>Edit roster</button>
              </div>
              <p className="mt-3 text-sm text-stone-600">{item.phone} · {item.email}</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {(item.tourists || []).map((tourist, index) => <li key={tourist._id || index} className="rounded-full bg-mist px-3 py-1 text-xs text-stone-600">{tourist.name}</li>)}
              </ul>
            </article>
          ))}
        </div>
      )}
      {booking && <RosterEditor key={booking._id} booking={booking} onClose={() => setBooking(null)} onSaved={reload} />}
    </section>
  );
}
