import { useState } from 'react';
import { api, errorText, useFetch } from '../../api';
import MediaUploader from '../../components/forms/MediaUploader.jsx';
import Status from '../../components/Status.jsx';

function Field({ field, value, onChange }) {
  const { type, label, options } = field;

  if (type === 'checkbox')
    return <label className="flex gap-2"><input type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)} />{label}</label>;

  if (type === 'select' || type === 'destination')
    return <Select label={label} value={value} options={options} onChange={onChange} remote={type === 'destination'} />;

  if (type === 'media')
    return (
      <div>
        <p>{label}</p>
        {value && <p className="text-sm break-all">{value} <button type="button" className="text-red-700" onClick={() => onChange('')}>Remove</button></p>}
        <MediaUploader imagesOnly={field.imagesOnly} onUploaded={(m) => onChange(m.url)} />
      </div>
    );

  if (type === 'gallery')
    return (
      <div>
        <p>{label}</p>
        {(value || []).map((m) => (
          <p key={m.url} className="text-sm break-all">{m.url} <button type="button" className="text-red-700" onClick={() => onChange((list) => list.filter((x) => x.url !== m.url))}>Remove</button></p>
        ))}
        <MediaUploader onUploaded={(m) => onChange((list) => [...(list || []), m])} />
      </div>
    );

  if (type === 'list')
    return <List field={field} value={value || []} onChange={onChange} />;

  const Tag = type === 'textarea' ? 'textarea' : 'input';
  return (
    <label>{label}
      <Tag type={type === 'textarea' ? undefined : type || 'text'} value={value ?? ''} required={field.required} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

function Select({ label, value, options, onChange, remote }) {
  const { data } = useFetch(remote ? '/destinations' : '/experiences');
  const list = remote ? (data || []).map((d) => [d._id, d.name]) : options.map((o) => [o, o]);
  return (
    <label>{label}
      <select value={value?._id || value || ''} onChange={(e) => onChange(e.target.value)}>
        <option value="">Choose…</option>
        {list.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
      </select>
    </label>
  );
}

// Rows such as itinerary days and journey stops
function List({ field, value, onChange }) {
  const set = (i, name, v) => onChange((list) => list.map((row, j) =>
    j === i ? { ...row, [name]: typeof v === 'function' ? v(row[name]) : v } : row));
  return (
    <fieldset className="grid gap-3">
      <legend className="font-semibold">{field.label}</legend>
      {value.map((row, i) => (
        <div key={row._id || row.key} className="grid gap-2 rounded-lg border border-stone-300 p-3">
          {field.fields.map((f) => <Field key={f.name} field={f} value={row[f.name]} onChange={(v) => set(i, f.name, v)} />)}
          <button type="button" className="text-left text-red-700" onClick={() => onChange((list) => list.filter((_, j) => j !== i))}>Remove row</button>
        </div>
      ))}
      <button type="button" className="text-left underline" onClick={() => onChange((list) => [...(list || []), { key: crypto.randomUUID() }])}>+ Add row</button>
    </fieldset>
  );
}

export default function ResourceManager({ title, url, nameKey, fields }) {
  const { data, loading, error, reload } = useFetch(url);
  const [form, setForm] = useState(null);
  const [note, setNote] = useState('');

  const change = (name) => (v) =>
    setForm((f) => f && { ...f, [name]: typeof v === 'function' ? v(f[name]) : v });

  const save = async (e) => {
    e.preventDefault();
    const body = {};
    for (const f of fields) {
      const v = form[f.name];
      // Empty number or choice is stored as "not set"
      body[f.name] = ['number', 'destination', 'select'].includes(f.type) && (v === '' || v == null) ? null : v?._id ?? v;
    }
    try {
      await (form._id ? api.put(`${url}/${form._id}`, body) : api.post(url, body));
      setForm(null); setNote('Saved'); reload();
    } catch (err) { setNote(errorText(err)); }
  };

  const remove = async (item) => {
    if (!confirm(`Delete "${item[nameKey]}"?`)) return;
    try { await api.delete(`${url}/${item._id}`); setForm(null); reload(); }
    catch (err) { setNote(errorText(err)); }
  };

  return (
    <>
      <div className="mb-4 flex justify-between">
        <h1 className="text-2xl font-bold">{title}</h1>
        <button className="btn" onClick={() => { setForm({}); setNote(''); }}>Add new</button>
      </div>
      <p role="status" className="mb-3">{note}</p>

      {form && (
        <form key={form._id || 'new'} onSubmit={save} className="mb-6 grid gap-3 rounded-xl bg-white p-4">
          {fields.map((f) => <Field key={f.name} field={f} value={form[f.name]} onChange={change(f.name)} />)}
          <div className="flex gap-3">
            <button className="btn">Save</button>
            <button type="button" onClick={() => setForm(null)}>Cancel</button>
          </div>
        </form>
      )}

      {!data ? <Status loading={loading} error={error} /> : data.map((item) => (
        <div key={item._id} className="mb-2 flex gap-4 rounded-xl bg-white p-3">
          <span className="flex-1">{item[nameKey]} {!item.isPublished && <em className="text-stone-500">(hidden)</em>}</span>
          <button onClick={() => { setForm(item); setNote(''); }}>Edit</button>
          <button className="text-red-700" onClick={() => remove(item)}>Delete</button>
        </div>
      ))}
    </>
  );
}
