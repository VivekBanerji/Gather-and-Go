import { useState } from 'react';
import { api, errorText, useFetch } from '../../api';

const money = (amount) => `₹${amount.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

function PaymentDetails({ settings, loading, error }) {
  if (loading) return <p className="text-sm text-stone-600">Loading payment details…</p>;
  if (error) return <p role="alert" className="text-sm text-red-700">{error}</p>;
  return (
    <div className="grid gap-3 rounded-2xl bg-white p-4 sm:grid-cols-[auto_1fr] sm:items-center">
      {settings?.qrImage && (
        <img src={settings.qrImage} alt="Scan to pay Gather&Go" className="mx-auto max-h-48 max-w-48 object-contain" />
      )}
      {settings?.paymentPhone && (
        <p className="text-sm text-stone-700">
          Payment phone / UPI contact:{' '}
          <a className="font-semibold text-leaf underline" href={`tel:${settings.paymentPhone.replace(/[^\d+]/g, '')}`}>
            {settings.paymentPhone}
          </a>
        </p>
      )}
      <p className="text-sm leading-relaxed text-stone-600 sm:col-span-2">
        Your booking stays pending until the Gather&amp;Go team verifies the payment.
      </p>
    </div>
  );
}

export default function BookingModal({ listing, listingType }) {
  const [open, setOpen] = useState(false);
  const [guests, setGuests] = useState(1);
  const [bookingType, setBookingType] = useState('full');
  const [slotId, setSlotId] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('offline');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [confirmation, setConfirmation] = useState(null);
  const { data: paymentSettings, loading: paymentLoading, error: paymentLoadError } = useFetch('/content/payment');
  const price = Number(listing.price);
  const total = price * guests;
  const deposit = Math.round(total * 100 / 3) / 100;
  const dueNow = bookingType === 'reservation_1_3' ? deposit : total;
  const availableSlots = (listing.slots || []).filter((slot) => slot.availableSeats > 0);
  const selectedSlot = availableSlots.find((slot) => slot._id === slotId);
  const overCapacity = selectedSlot && guests > selectedSlot.availableSeats;

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const { data } = await api.post('/bookings', {
        listingType,
        listingId: listing._id,
        slotId: slotId || undefined,
        customerName: event.currentTarget.customerName.value,
        email: event.currentTarget.email.value,
        phone: event.currentTarget.phone.value,
        guests,
        bookingType,
        paymentMethod,
      });
      setConfirmation(data);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <button type="button" className="btn" disabled={!Number.isFinite(price) || price <= 0}
        onClick={() => { setOpen(true); setConfirmation(null); setError(''); }}>
        {Number.isFinite(price) && price > 0 ? `Book this ${listingType}` : 'Contact us for pricing'}
      </button>
      {open && (
        <div role="dialog" aria-modal="true" aria-labelledby="booking-title"
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4"
          onClick={(event) => { if (event.target === event.currentTarget) setOpen(false); }}>
          <section className="my-auto w-full max-w-xl rounded-3xl bg-mist p-5 shadow-2xl md:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold tracking-[0.16em] text-sun uppercase">Plan your journey</p>
                <h2 id="booking-title" className="mt-1 font-display text-3xl text-leaf">{listing.title || listing.name}</h2>
                <p className="mt-1 text-sm text-stone-600">From {money(price)} per guest</p>
              </div>
              <button type="button" aria-label="Close booking form"
                className="rounded-full bg-white px-3 py-1.5 text-lg text-stone-500 hover:text-leaf"
                onClick={() => setOpen(false)}>×</button>
            </div>

            {confirmation ? (
              <div className="mt-6 rounded-2xl border border-leaf/15 bg-white p-5">
                <p className="font-display text-2xl text-leaf">Request received</p>
                <p className="mt-2 leading-relaxed text-stone-600">{confirmation.message}</p>
                <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                  <div><dt className="text-stone-500">Total</dt><dd className="font-semibold">{money(confirmation.booking.totalAmount)}</dd></div>
                  <div><dt className="text-stone-500">Requested now</dt><dd className="font-semibold">{money(dueNow)}</dd></div>
                  <div><dt className="text-stone-500">Payment method</dt><dd className="font-semibold">{paymentMethod === 'qr' ? 'QR / UPI' : 'Offline'}</dd></div>
                </dl>
                {paymentMethod === 'qr' && (
                  <div className="mt-4">
                    <PaymentDetails settings={paymentSettings} loading={paymentLoading} error={paymentLoadError} />
                  </div>
                )}
                <p className="mt-4 text-sm text-stone-500">Payment remains pending until your booking team confirms it.</p>
                <button type="button" className="btn mt-5" onClick={() => setOpen(false)}>Done</button>
              </div>
            ) : (
              <form onSubmit={submit} className="mt-6 grid gap-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="grid gap-1 text-sm font-medium">Full name
                    <input name="customerName" autoComplete="name" required maxLength={120} />
                  </label>
                  <label className="grid gap-1 text-sm font-medium">Phone number
                    <input name="phone" type="tel" autoComplete="tel" required maxLength={30} />
                  </label>
                </div>
                <label className="grid gap-1 text-sm font-medium">Email
                  <input name="email" type="email" autoComplete="email" required maxLength={150} />
                </label>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="grid gap-1 text-sm font-medium">Number of guests
                    <input type="number" min="1" max="50" value={guests}
                      onChange={(event) => setGuests(Number(event.target.value))} required />
                  </label>
                  <label className="grid gap-1 text-sm font-medium">Preferred slot (optional)
                    <select value={slotId} onChange={(event) => setSlotId(event.target.value)}>
                      <option value="">No preference — assign later</option>
                      {availableSlots.map((slot) => (
                        <option key={slot._id} value={slot._id}>
                          {slot.slotName} · {new Date(slot.startDate).toLocaleDateString('en-IN')} · {slot.availableSeats} spots
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
                {overCapacity && <p className="text-sm text-red-700">Only {selectedSlot.availableSeats} spaces remain in this slot.</p>}

                <fieldset className="grid gap-2">
                  <legend className="mb-2 text-sm font-semibold text-leaf">Booking payment plan</legend>
                  <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-stone-200 bg-white p-4">
                    <input className="mt-1" type="radio" name="bookingType" value="full"
                      checked={bookingType === 'full'} onChange={() => setBookingType('full')} />
                    <span><span className="block font-semibold">Full payment · {money(total)}</span><span className="text-sm text-stone-500">Pay the full trip total.</span></span>
                  </label>
                  <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-stone-200 bg-white p-4">
                    <input className="mt-1" type="radio" name="bookingType" value="reservation_1_3"
                      checked={bookingType === 'reservation_1_3'} onChange={() => setBookingType('reservation_1_3')} />
                    <span><span className="block font-semibold">Reserve with 1/3 · {money(deposit)}</span><span className="text-sm text-stone-500">The remaining {money(total - deposit)} stays pending.</span></span>
                  </label>
                </fieldset>
                <fieldset className="grid gap-2">
                  <legend className="mb-2 text-sm font-semibold text-leaf">How would you like to pay?</legend>
                  <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-stone-200 bg-white p-4">
                    <input className="mt-1" type="radio" name="paymentMethod" value="offline"
                      checked={paymentMethod === 'offline'} onChange={() => setPaymentMethod('offline')} />
                    <span><span className="block font-semibold">Pay offline</span><span className="text-sm text-stone-500">Arrange payment with our team; it will be recorded after confirmation.</span></span>
                  </label>
                  <label className={`flex items-start gap-3 rounded-2xl border border-stone-200 bg-white p-4 ${paymentSettings?.qrImage || paymentSettings?.paymentPhone ? 'cursor-pointer' : 'cursor-not-allowed opacity-60'}`}>
                    <input className="mt-1" type="radio" name="paymentMethod" value="qr"
                      checked={paymentMethod === 'qr'}
                      disabled={!paymentSettings?.qrImage && !paymentSettings?.paymentPhone}
                      onChange={() => setPaymentMethod('qr')} />
                    <span>
                      <span className="block font-semibold">Pay with QR / UPI</span>
                      <span className="text-sm text-stone-500">
                        {paymentSettings?.qrImage || paymentSettings?.paymentPhone
                          ? 'Show payment details before and after sending your request.'
                          : paymentLoading ? 'Loading payment options…' : 'QR / UPI details are not set up yet; choose offline.'}
                      </span>
                    </span>
                  </label>
                </fieldset>
                {paymentMethod === 'qr' && (
                  <PaymentDetails settings={paymentSettings} loading={paymentLoading} error={paymentLoadError} />
                )}
                <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm leading-relaxed text-amber-900">
                  This form records a booking request. QR / UPI transfers are not automatically verified; our team will confirm payment.
                </p>
                {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
                <button className="btn w-full" disabled={busy || Boolean(overCapacity)}>
                  {busy ? 'Sending request…' : `Request booking · ${money(dueNow)} due`}
                </button>
              </form>
            )}
          </section>
        </div>
      )}
    </>
  );
}
