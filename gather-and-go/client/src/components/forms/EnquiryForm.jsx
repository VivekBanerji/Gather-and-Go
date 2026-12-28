import { useState } from 'react';
import { api, errorText } from '../../api';

export default function EnquiryForm({ trip, stay }) {
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const whatsapp = import.meta.env.VITE_WHATSAPP || '918590942157';

  const submit = async (e) => {
    e.preventDefault();
    const form = e.target;
    setBusy(true);
    try {
      const { data } = await api.post('/enquiries', { ...Object.fromEntries(new FormData(form)), trip, stay });
      setNote(data.message);
      form.reset();
    } catch (err) {
      setNote(errorText(err));
    }
    setBusy(false);
  };

  return (
    <form onSubmit={submit} className="grid max-w-md gap-3">
      <input name="name" placeholder="Your name" aria-label="Your name" required />
      <input name="phone" type="tel" placeholder="Phone" aria-label="Phone" required />
      <input name="email" type="email" placeholder="Email (optional)" aria-label="Email" />
      <textarea name="message" rows="4" placeholder="Tell us about your trip" aria-label="Message" />
      <button className="btn" disabled={busy}>Send enquiry</button>
      {whatsapp && <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noreferrer" className="text-center text-leaf underline">Chat on WhatsApp</a>}
      <p role="status">{note}</p>
    </form>
  );
}
