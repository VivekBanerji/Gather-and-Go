import { useState } from 'react';
import { api, errorText, useFetch } from '../../api';
import MediaUploader from '../../components/forms/MediaUploader.jsx';
import Status from '../../components/Status.jsx';

export default function PaymentSettings() {
  const { data, loading, error, reload } = useFetch('/content/payment');
  const [qrImage, setQrImage] = useState(null);
  const [paymentPhone, setPaymentPhone] = useState(null);
  const [note, setNote] = useState('');
  const preview = qrImage ?? data?.qrImage ?? '';

  const save = async (event) => {
    event.preventDefault();
    try {
      await api.put('/content/payment', {
        qrImage: qrImage ?? data.qrImage,
        paymentPhone: paymentPhone ?? data.paymentPhone,
      });
      setQrImage(null);
      setPaymentPhone(null);
      setNote('Payment details saved.');
      reload();
    } catch (saveError) {
      setNote(errorText(saveError));
    }
  };

  if (!data) return <Status loading={loading} error={error} />;

  return (
    <section className="mx-auto max-w-4xl">
      <div className="mb-6">
        <p className="text-sm font-semibold tracking-[0.18em] text-sun uppercase">Booking payments</p>
        <h2 className="mt-1 font-display text-4xl text-leaf">Payment settings</h2>
        <p className="mt-2 text-stone-600">Add the QR code and phone number guests can use when they choose QR / UPI.</p>
      </div>

      <form onSubmit={save} className="grid gap-6 rounded-3xl border border-stone-200 bg-white p-5 shadow-sm md:grid-cols-[1fr_1fr] md:p-7">
        <div className="grid content-start gap-4">
          <div className="flex min-h-64 items-center justify-center overflow-hidden rounded-2xl bg-mist p-4">
            {preview ? (
              <img src={preview} alt="Guest payment QR code" className="max-h-72 max-w-full object-contain" />
            ) : (
              <p className="px-6 text-center text-stone-500">No payment QR uploaded.</p>
            )}
          </div>
          <div>
            <p className="font-semibold text-leaf">Payment QR code</p>
            <p className="mt-1 text-sm text-stone-500">Upload a clear JPG, PNG, or WebP QR image.</p>
          </div>
          <MediaUploader imagesOnly onUploaded={(media) => { setQrImage(media.url); setNote(''); }} />
          {preview && (
            <button type="button" className="justify-self-start text-sm font-medium text-red-700 hover:underline"
              onClick={() => { setQrImage(''); setNote(''); }}>
              Remove QR code
            </button>
          )}
        </div>

        <div className="flex flex-col gap-5">
          <label className="grid gap-2 text-sm font-semibold text-leaf">
            Payment phone number
            <input type="tel" inputMode="tel" maxLength={40} placeholder="+91 85909 42157"
              value={paymentPhone ?? data.paymentPhone}
              onChange={(event) => { setPaymentPhone(event.target.value); setNote(''); }} />
            <span className="font-normal leading-relaxed text-stone-500">Guests see this number alongside the QR code. Include the country code if needed.</span>
          </label>
          <p className="rounded-2xl bg-amber-50 p-4 text-sm leading-relaxed text-amber-900">
            QR / UPI payments are not automatically verified. Bookings remain pending until an admin records the payment in Registrations.
          </p>
          <div className="mt-auto flex flex-wrap items-center gap-3 border-t border-stone-100 pt-4">
            <button className="btn" disabled={qrImage === null && paymentPhone === null}>Save payment details</button>
            <p role="status" className="text-sm text-stone-600">{note}</p>
          </div>
        </div>
      </form>
    </section>
  );
}
