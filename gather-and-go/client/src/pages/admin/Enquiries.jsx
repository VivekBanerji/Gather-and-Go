import { useEffect, useState } from 'react';
import { api, errorText, useFetch } from '../../api';
import Status from '../../components/Status.jsx';

export default function Enquiries() {
  const { data, loading, error, reload } = useFetch('/enquiries');
  const [note, setNote] = useState('');
  useEffect(() => {
    const interval = window.setInterval(reload, 15000);
    return () => window.clearInterval(interval);
  }, [reload]);
  if (!data) return <Status loading={loading} error={error} />;

  const setStatus = async (id, status) => {
    try {
      await api.put(`/enquiries/${id}`, { status });
      setNote('Enquiry status updated.');
      reload();
    } catch (e) {
      setNote(errorText(e));
    }
  };

  return (
    <section>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold tracking-[0.18em] text-sun uppercase">Guest messages</p>
          <h2 className="mt-1 font-display text-4xl text-leaf">Enquiries</h2>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={reload}
            className="rounded-full border border-leaf/15 bg-white px-4 py-2 text-sm font-semibold text-leaf shadow-sm transition hover:bg-leaf/5">
            Refresh
          </button>
          <p className="rounded-full bg-white px-4 py-2 text-sm font-medium text-stone-600 shadow-sm">
            {data.length} {data.length === 1 ? 'message' : 'messages'}
          </p>
        </div>
      </div>
      {note && <p role="status" className="mb-4 rounded-2xl bg-white px-4 py-3 text-sm text-leaf shadow-sm">{note}</p>}
      {data.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-leaf/25 bg-white px-6 py-14 text-center">
          <p className="font-display text-2xl text-leaf">Your next conversation starts here.</p>
          <p className="mt-2 text-stone-500">New travel enquiries will appear in this space.</p>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {data.map((q) => (
            <article key={q._id} className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm transition hover:shadow-md md:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="text-lg font-semibold text-leaf">{q.name}</h3>
                  <a href={`tel:${q.phone}`} className="mt-1 inline-block text-sm font-medium text-sun hover:underline">{q.phone}</a>
                </div>
                <time className="text-right text-xs text-stone-500">{new Date(q.createdAt).toLocaleString('en-IN')}</time>
              </div>
              <div className="mt-4 flex flex-wrap gap-2 text-sm text-stone-500">
                {q.email && <a className="rounded-full bg-mist px-3 py-1 hover:text-leaf" href={`mailto:${q.email}`}>{q.email}</a>}
                {(q.trip?.title || q.stay?.name) && (
                  <span className="rounded-full bg-mist px-3 py-1">{q.trip?.title || q.stay?.name}</span>
                )}
              </div>
              <p className="mt-4 min-h-16 whitespace-pre-wrap rounded-2xl bg-mist/70 p-4 leading-relaxed text-stone-700">
                {q.message || 'No message provided.'}
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                  q.status === 'booked' ? 'bg-leaf/10 text-leaf' :
                    q.status === 'contacted' ? 'bg-amber-100 text-amber-800' : 'bg-sun/10 text-sun'
                }`}>{q.status}</span>
                <label className="flex items-center gap-2 text-sm font-medium text-stone-600">
                  Update status
                  <select className="w-auto min-w-32 rounded-full py-2 text-sm" value={q.status}
                    onChange={(e) => setStatus(q._id, e.target.value)} aria-label={`Status for ${q.name}`}>
                    <option value="new">New</option>
                    <option value="contacted">Contacted</option>
                    <option value="booked">Booked</option>
                  </select>
                </label>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
