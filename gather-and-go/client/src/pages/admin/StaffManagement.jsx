import { useState } from 'react';
import { api, errorText, useFetch } from '../../api';
import MediaUploader from '../../components/forms/MediaUploader.jsx';
import PrivateProof from '../../components/forms/PrivateProof.jsx';
import Status from '../../components/Status.jsx';

const emptyInstructor = { name: '', email: '', password: '', phone: '', specialization: '', notes: '', idProofUrl: '' };
const emptyCoAdmin = { name: '', email: '', password: '' };

export function Instructors() {
  const { data, loading, error, reload } = useFetch('/staff/instructors');
  const [form, setForm] = useState(null);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  if (!data) return <Status loading={loading} error={error} />;

  const save = async (event) => {
    event.preventDefault();
    setBusy(true);
    setNote('');
    const body = { ...form };
    if (!body.password) delete body.password;
    try {
      if (form._id) await api.put(`/staff/instructors/${form._id}`, body);
      else await api.post('/staff/instructors', body);
      setForm(null);
      setNote('Instructor profile saved.');
      reload();
    } catch (err) {
      setNote(errorText(err));
    } finally {
      setBusy(false);
    }
  };

  const toggleActive = async (instructor) => {
    try {
      await api.put(`/staff/instructors/${instructor._id}`, { isActive: !instructor.isActive });
      setNote('Instructor status updated.');
      reload();
    } catch (err) {
      setNote(errorText(err));
    }
  };

  return (
    <section>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div><p className="text-sm font-semibold tracking-[0.18em] text-sun uppercase">Team access</p><h2 className="mt-1 font-display text-4xl text-leaf">Instructors</h2></div>
        <button className="btn" onClick={() => { setForm({ ...emptyInstructor }); setNote(''); }}>+ Add instructor</button>
      </div>
      {note && <p role="status" className="mb-4 rounded-2xl bg-white px-4 py-3 text-sm text-leaf shadow-sm">{note}</p>}
      {form && (
        <form onSubmit={save} className="mb-6 grid gap-4 rounded-3xl border border-stone-200 bg-white p-5 shadow-sm md:p-7">
          <div className="flex items-start justify-between gap-4"><h3 className="font-display text-2xl text-leaf">{form._id ? `Edit ${form.name}` : 'New instructor'}</h3>
            <button type="button" className="text-sm text-stone-500 hover:text-leaf" onClick={() => setForm(null)}>Close</button></div>
          <div className="grid gap-3 md:grid-cols-2">
            <label className="grid gap-1 text-sm font-medium">Name<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
            <label className="grid gap-1 text-sm font-medium">Email<input required type="email" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
            <label className="grid gap-1 text-sm font-medium">Phone<input type="tel" value={form.phone || ''} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></label>
            <label className="grid gap-1 text-sm font-medium">Specialization<input value={form.specialization || ''} onChange={(e) => setForm({ ...form, specialization: e.target.value })} /></label>
            <label className="grid gap-1 text-sm font-medium md:col-span-2">Notes<textarea rows="2" value={form.notes || ''} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></label>
            <label className="grid gap-1 text-sm font-medium md:col-span-2">{form._id ? 'New password (leave blank to keep current)' : 'Password (10+ characters)'}
              <input type="password" autoComplete="new-password" required={!form._id} minLength="10" value={form.password || ''} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            </label>
          </div>
          <div className="rounded-2xl bg-mist p-4">
            <p className="mb-2 text-sm font-semibold text-leaf">Private ID proof</p>
            <p className="mb-3 text-xs text-stone-500">Stored in a separate private bucket; only Admins and Co-Admins can view it.</p>
            <MediaUploader privateOnly onUploaded={(media) => setForm({ ...form, idProofUrl: media.url })} />
            {form.idProofUrl && <div className="mt-2"><PrivateProof url={form.idProofUrl} /></div>}
          </div>
          <div className="flex flex-wrap gap-3 border-t border-stone-100 pt-4">
            <button className="btn" disabled={busy}>{busy ? 'Saving…' : 'Save instructor'}</button>
            <button type="button" className="rounded-full px-5 py-3 text-sm text-stone-600 hover:bg-mist" onClick={() => setForm(null)}>Cancel</button>
          </div>
        </form>
      )}
      {data.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-leaf/25 bg-white px-6 py-14 text-center text-stone-500">Add instructors here, then assign them to scheduled slots.</div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {data.map((instructor) => (
            <article key={instructor._id} className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div><h3 className="font-semibold text-leaf">{instructor.name}</h3><p className="mt-1 text-sm text-stone-500">{instructor.specialization || 'Instructor'}</p></div>
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${instructor.isActive ? 'bg-leaf/10 text-leaf' : 'bg-stone-100 text-stone-500'}`}>{instructor.isActive ? 'Active' : 'Inactive'}</span>
              </div>
              <p className="mt-3 text-sm text-stone-600">{instructor.email}{instructor.phone ? ` · ${instructor.phone}` : ''}</p>
              {instructor.notes && <p className="mt-2 text-sm text-stone-500">{instructor.notes}</p>}
              {instructor.idProofUrl && <div className="mt-3"><PrivateProof url={instructor.idProofUrl} /></div>}
              <div className="mt-4 flex gap-3 border-t border-stone-100 pt-3">
                <button className="text-sm font-medium text-leaf hover:underline" onClick={() => { setForm({ ...instructor, password: '' }); setNote(''); }}>Edit</button>
                <button className="text-sm font-medium text-stone-500 hover:underline" onClick={() => toggleActive(instructor)}>{instructor.isActive ? 'Disable login' : 'Enable login'}</button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export function CoAdmins() {
  const { data, loading, error, reload } = useFetch('/staff/coadmins');
  const [form, setForm] = useState(null);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  if (!data) return <Status loading={loading} error={error} />;

  const save = async (event) => {
    event.preventDefault();
    setBusy(true);
    setNote('');
    const body = { ...form };
    if (!body.password) delete body.password;
    try {
      if (form._id) await api.put(`/staff/coadmins/${form._id}`, body);
      else await api.post('/staff/coadmins', body);
      setForm(null);
      setNote('Co-Admin account saved.');
      reload();
    } catch (err) {
      setNote(errorText(err));
    } finally {
      setBusy(false);
    }
  };

  const remove = async (coAdmin) => {
    if (!confirm(`Permanently remove ${coAdmin.name}'s Co-Admin account?`)) return;
    try {
      await api.delete(`/staff/coadmins/${coAdmin._id}`);
      setNote('Co-Admin account removed.');
      reload();
    } catch (err) {
      setNote(errorText(err));
    }
  };

  const toggleActive = async (coAdmin) => {
    try {
      await api.put(`/staff/coadmins/${coAdmin._id}`, { isActive: !coAdmin.isActive });
      setNote('Co-Admin access updated.');
      reload();
    } catch (err) {
      setNote(errorText(err));
    }
  };

  return (
    <section>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div><p className="text-sm font-semibold tracking-[0.18em] text-sun uppercase">Super Admin only</p><h2 className="mt-1 font-display text-4xl text-leaf">Co-Admins</h2></div>
        <button className="btn" onClick={() => { setForm({ ...emptyCoAdmin }); setNote(''); }}>+ Add Co-Admin</button>
      </div>
      {note && <p role="status" className="mb-4 rounded-2xl bg-white px-4 py-3 text-sm text-leaf shadow-sm">{note}</p>}
      {form && (
        <form onSubmit={save} className="mb-6 grid gap-4 rounded-3xl border border-stone-200 bg-white p-5 shadow-sm md:grid-cols-2">
          <h3 className="font-display text-2xl text-leaf md:col-span-2">{form._id ? `Edit ${form.name}` : 'Create Co-Admin account'}</h3>
          <label className="grid gap-1 text-sm font-medium">Name<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
          <label className="grid gap-1 text-sm font-medium">Email<input required type="email" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
          <label className="grid gap-1 text-sm font-medium md:col-span-2">{form._id ? 'New password (leave blank to keep current)' : 'Password (10+ characters)'}
            <input type="password" autoComplete="new-password" required={!form._id} minLength="10" value={form.password || ''} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          </label>
          <div className="flex flex-wrap gap-3 md:col-span-2">
            <button className="btn" disabled={busy}>{busy ? 'Saving…' : 'Save account'}</button>
            <button type="button" className="rounded-full px-5 py-3 text-sm text-stone-600 hover:bg-mist" onClick={() => setForm(null)}>Cancel</button>
          </div>
        </form>
      )}
      {data.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-leaf/25 bg-white px-6 py-14 text-center text-stone-500">No Co-Admin accounts yet.</div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {data.map((coAdmin) => (
            <article key={coAdmin._id} className="flex items-center justify-between gap-4 rounded-3xl border border-stone-200 bg-white p-5 shadow-sm">
              <div><h3 className="font-semibold text-leaf">{coAdmin.name}</h3><p className="mt-1 text-sm text-stone-500">{coAdmin.email}</p><p className="mt-1 text-xs text-stone-400">{coAdmin.isActive ? 'Active' : 'Disabled'}</p></div>
              <div className="flex flex-col items-end gap-2">
                <button className="text-sm font-medium text-leaf hover:underline" onClick={() => { setForm({ ...coAdmin, password: '' }); setNote(''); }}>Edit</button>
                <button className="text-sm font-medium text-stone-500 hover:underline" onClick={() => toggleActive(coAdmin)}>{coAdmin.isActive ? 'Disable' : 'Enable'}</button>
                <button className="text-sm font-medium text-red-700 hover:underline" onClick={() => remove(coAdmin)}>Remove</button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
