import { useState } from 'react';
import { api, errorText } from '../../api';

const reassurances = [
  'Direct local support',
  'Flexible dates & group sizing',
  'Fast reply on WhatsApp',
  'Custom Kerala itineraries',
];

export default function EnquiryForm({ trip, stay, showHelpPanel = true }) {
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const whatsapp = import.meta.env.VITE_WHATSAPP || '918590942157';
  const phone = import.meta.env.VITE_PHONE;
  const email = import.meta.env.VITE_EMAIL;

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

  const form = (
    <form onSubmit={submit} className={showHelpPanel ? 'flex h-full flex-col gap-3 lg:col-span-6' : 'grid max-w-md gap-3'}>
      <input name="name" placeholder="Your name" aria-label="Your name" required />
      <input name="phone" type="tel" placeholder="Phone" aria-label="Phone" required />
      <input name="email" type="email" placeholder="Email (optional)" aria-label="Email" />
      <textarea name="message" rows="4" placeholder="Tell us about your trip" aria-label="Message" />
      <div className={`grid gap-3 ${showHelpPanel ? 'mt-auto lg:pb-8' : ''}`}>
        {whatsapp && <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noreferrer" className={`text-center text-leaf underline ${showHelpPanel ? 'lg:order-first' : ''}`}>Chat on WhatsApp</a>}
        <button className={`btn ${showHelpPanel ? 'lg:order-last' : ''}`} disabled={busy}>Send enquiry</button>
        <p role="status">{note}</p>
      </div>
    </form>
  );

  if (!showHelpPanel) return form;

  return (
    <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
      {form}
      <aside className="flex h-full flex-col justify-between rounded-[22px] border border-white/50 bg-sand/90 p-6 text-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] backdrop-blur-md md:p-8 lg:col-span-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">Why enquire with us</p>
        <h3 className="mt-3 text-2xl font-semibold tracking-tight">Plan your {stay ? 'stay' : 'trip'} effortlessly</h3>
        <p className="mt-2 leading-relaxed text-muted">
          Get a personal reply with availability, pricing and ideas for your trip.
        </p>

        <ul className="mt-6 grid gap-4">
          {reassurances.map((item) => (
            <li key={item} className="flex items-center gap-3 text-sm font-medium">
              <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-5 w-5 shrink-0 text-forest">
                <circle cx="10" cy="10" r="8.25" stroke="currentColor" strokeWidth="1.5" />
                <path d="m6.5 10 2.2 2.2 4.8-4.8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {item}
            </li>
          ))}
        </ul>

        <div className="mt-auto border-t border-border pt-5">
          <h4 className="font-semibold">Prefer a quick chat?</h4>
          <p className="mt-1 text-sm text-muted">Response hours: Daily, 8 am–6 pm IST</p>
          {whatsapp && (
            <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noreferrer"
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-forest px-5 py-3 text-sm font-semibold text-cream transition hover:brightness-110">
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-5 w-5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8">
                <path d="M20.5 11.5a8.4 8.4 0 0 1-12.4 7.4L3 20l1.2-4.8A8.4 8.4 0 1 1 20.5 11.5Z" />
                <path d="M8.2 7.7c.2-.5.5-.5.8-.5h.5c.2 0 .4.1.5.4l.8 1.9c.1.2.1.4 0 .5l-.6.7c-.2.2-.2.4-.1.6.4.7 1 1.3 1.7 1.7.2.1.4.1.6-.1l.7-.7c.2-.2.4-.2.6-.1l1.8.9c.2.1.3.3.3.5 0 .3-.2 1.1-.7 1.4-.5.4-1.1.5-1.8.3-1-.3-2.2-.9-3.3-1.9-1-.9-1.7-2.1-1.9-3.1-.2-.9 0-1.6.3-2.1Z" />
              </svg>
              Chat on WhatsApp
            </a>
          )}
          {(phone || email) && (
            <div className="mt-4 grid gap-1 text-sm text-muted">
              {phone && <a className="w-fit hover:text-forest" href={`tel:${phone.replace(/[^\d+]/g, '')}`}>{phone}</a>}
              {email && <a className="w-fit hover:text-forest" href={`mailto:${email}`}>{email}</a>}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
