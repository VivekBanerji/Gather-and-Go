import { api, errorText, useFetch } from '../../api';
import Status from '../../components/Status.jsx';

export default function Enquiries() {
  const { data, loading, error, reload } = useFetch('/enquiries');
  if (!data) return <Status loading={loading} error={error} />;

  const setStatus = async (id, status) => {
    try { await api.put(`/enquiries/${id}`, { status }); reload(); }
    catch (e) { alert(errorText(e)); }
  };

  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">Enquiries</h1>
      {data.length === 0 && <p>No enquiries yet.</p>}
      {data.map((q) => (
        <div key={q._id} className="mb-3 rounded-xl bg-white p-4">
          <p className="font-semibold">{q.name} · <a href={`tel:${q.phone}`}>{q.phone}</a></p>
          <p className="text-sm text-stone-500">{[q.email, q.trip?.title, new Date(q.createdAt).toLocaleString('en-IN')].filter(Boolean).join(' · ')}</p>
          <p className="my-2">{q.message}</p>
          <select value={q.status} onChange={(e) => setStatus(q._id, e.target.value)} aria-label="Status">
            <option value="new">New</option>
            <option value="contacted">Contacted</option>
            <option value="booked">Booked</option>
          </select>
        </div>
      ))}
    </>
  );
}
