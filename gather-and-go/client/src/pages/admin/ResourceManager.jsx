import { useState } from 'react';
import { api, errorText, useFetch } from '../../api';
import MediaUploader from '../../components/forms/MediaUploader.jsx';
import Status from '../../components/Status.jsx';

function Field({ field, value, onChange, onSelectSource }) {
  const { type, label, options } = field;

  if (type === 'slideSource')
    return <ListingSourceSelector value={value} onChange={onChange} onSelectSource={onSelectSource} />;

  if (type === 'checkbox')
    return <label className="flex gap-2"><input type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)} />{label}</label>;

  if (type === 'select' || type === 'destination')
    return <Select label={label} value={value} options={options} onChange={onChange} remote={type === 'destination'} />;

  if (type === 'media')
    return (
      <div className="min-w-0">
        <p className="mb-2 font-medium">{label}</p>
        {value && (
          <div className="mb-3 flex items-center gap-3 rounded-2xl bg-mist p-3">
            <img src={value} alt="" className="h-16 w-20 rounded-xl object-cover" />
            <button type="button" className="text-sm font-medium text-red-700 hover:underline" onClick={() => onChange('')}>Remove image</button>
          </div>
        )}
        <MediaUploader imagesOnly={field.imagesOnly} onUploaded={(m) => onChange(m.url)} />
      </div>
    );

  if (type === 'gallery')
    return (
      <div className="min-w-0">
        <p className="mb-2 font-medium">{label}</p>
        <div className="mb-3 flex flex-wrap gap-3">
          {(value || []).map((m) => (
            <div key={m.url} className="relative">
              {m.type === 'video' ? (
                <video src={m.url} controls className="h-24 w-32 rounded-xl bg-stone-900 object-cover" />
              ) : (
                <img src={m.url} alt="" className="h-24 w-32 rounded-xl object-cover" />
              )}
              <button type="button" aria-label="Remove media" className="absolute -top-2 -right-2 flex h-7 w-7 items-center justify-center rounded-full bg-red-700 text-sm text-white shadow"
                onClick={() => onChange((list) => list.filter((x) => x.url !== m.url))}>
                ×
              </button>
            </div>
          ))}
        </div>
        <MediaUploader onUploaded={(m) => onChange((list) => [...(list || []), m])} />
      </div>
    );

  if (type === 'list')
    return <List field={field} value={value || []} onChange={onChange} />;

  const Tag = type === 'textarea' ? 'textarea' : 'input';
  const inputValue = type === 'date'
    ? value && !Number.isNaN(new Date(value).getTime()) ? new Date(value).toISOString().slice(0, 10) : ''
    : value ?? '';
  return (
    <label>{label}
      <Tag type={type === 'textarea' ? undefined : type || 'text'} value={inputValue}
        required={field.required} placeholder={field.placeholder} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

function Select({ label, value, options, onChange, remote }) {
  const { data } = useFetch(remote ? '/destinations' : '/experiences');
  const list = remote ? (data || []).map((d) => [d._id, d.name]) :
    options.map((option) => Array.isArray(option) ? option : [option, option]);
  return (
    <label>{label}
      <select value={value?._id || value || ''} onChange={(e) => onChange(e.target.value)}>
        <option value="">Choose…</option>
        {list.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
      </select>
    </label>
  );
}

function ListingSourceSelector({ value, onChange, onSelectSource }) {
  const destinations = useFetch('/destinations');
  const trips = useFetch('/trips');
  const stays = useFetch('/stays');
  const [sourceType, setSourceType] = useState(value?.type || '');
  const sources = { destination: destinations, trip: trips, stay: stays };
  const current = sources[sourceType];
  const items = (current?.data || []).filter((item) => item.isPublished);
  const paths = { destination: 'destinations', trip: 'trips', stay: 'stays' };
  const clearSource = () => onSelectSource({
    source: null,
    sourceType: null,
    sourceId: null,
    title: '',
    subtitle: '',
    ctaText: '',
    ctaLink: '',
    coverImage: '',
  });
  const selectItem = (id) => {
    if (!id) return clearSource();
    const item = items.find((entry) => entry._id === id);
    if (!item) return clearSource();
    const title = item.title || item.name;
    onSelectSource({
      source: { type: sourceType, id: item._id },
      sourceType,
      sourceId: item._id,
      title,
      subtitle: item.summary || item.description || '',
      ctaText: `Explore ${title} →`,
      ctaLink: `/${paths[sourceType]}/${item.slug}`,
      coverImage: item.coverImage || '',
    });
  };

  return (
    <div className="grid gap-3">
      <label>Use an existing destination, trip, or stay
        <select value={sourceType} onChange={(event) => {
          setSourceType(event.target.value);
          clearSource();
        }}>
          <option value="">Custom slide</option>
          <option value="destination">Destination</option>
          <option value="trip">Trip</option>
          <option value="stay">Stay</option>
        </select>
      </label>
      {sourceType && (
        <>
          <label>Choose a published item
            <select value={value?.id || ''} onChange={(event) => selectItem(event.target.value)} disabled={current.loading}>
              <option value="">Choose…</option>
              {value?.id && !items.some((item) => item._id === value.id) && (
                <option value={value.id}>Previously selected item (unavailable)</option>
              )}
              {items.map((item) => <option key={item._id} value={item._id}>{item.title || item.name}</option>)}
            </select>
          </label>
          {current.error && <p role="alert" className="text-sm text-red-700">{current.error}</p>}
          {!current.loading && !current.error && items.length === 0 && (
            <p className="text-sm text-stone-500">No published {paths[sourceType]} are available to select.</p>
          )}
        </>
      )}
    </div>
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

export default function ResourceManager({ title, url, nameKey, fields, initialValues = {} }) {
  const { data, loading, error, reload } = useFetch(url);
  const [form, setForm] = useState(null);
  const [note, setNote] = useState('');
  const [hiddenIds, setHiddenIds] = useState(() => new Set());
  const items = data?.filter((item) => !hiddenIds.has(String(item._id)));

  const change = (name) => (v) =>
    setForm((f) => f && { ...f, [name]: typeof v === 'function' ? v(f[name]) : v });

  const save = async (e) => {
    e.preventDefault();
    const body = {};
    for (const f of fields) {
      const visible = !f.showWhen || form[f.showWhen.field] === f.showWhen.value;
      const v = visible ? form[f.name] ?? f.defaultValue : null;
      if (f.type === 'slideSource') {
        body.sourceType = v?.type || null;
        body.sourceId = v?.id || null;
        continue;
      }
      // Empty number or choice is stored as "not set"
      body[f.name] = ['number', 'date', 'destination', 'select'].includes(f.type) && (v === '' || v == null) ? null : v?._id ?? v;
    }
    try {
      await (form._id ? api.put(`${url}/${form._id}`, body) : api.post(url, body));
      setForm(null); setNote('Saved'); reload();
    } catch (err) { setNote(errorText(err)); }
  };

  const remove = async (item) => {
    if (!confirm(`Delete "${item[nameKey]}"?`)) return;
    const id = String(item._id);
    setHiddenIds((ids) => new Set(ids).add(id));
    try {
      const { data: result } = await api.delete(`${url}/${id}`);
      setForm(null);
      setNote(result.message);
      reload();
    } catch (err) {
      setHiddenIds((ids) => {
        const next = new Set(ids);
        next.delete(id);
        return next;
      });
      setNote(errorText(err));
    }
  };

  return (
    <section>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold tracking-[0.18em] text-sun uppercase">Manage your catalog</p>
          <h2 className="mt-1 font-display text-4xl text-leaf">{title}</h2>
        </div>
        <button className="btn" onClick={() => { setForm({ ...initialValues }); setNote(''); }}>+ Add new</button>
      </div>
      {note && <p role="status" className="mb-4 rounded-2xl bg-white px-4 py-3 text-sm text-leaf shadow-sm">{note}</p>}

      {form && (
        <form key={form._id || 'new'} onSubmit={save} className="mb-6 grid gap-5 rounded-3xl border border-stone-200 bg-white p-5 shadow-sm md:p-7">
          <h3 className="font-display text-2xl text-leaf">{form._id ? `Edit ${form[nameKey]}` : `Add ${title.toLowerCase()}`}</h3>
          <div className="grid gap-4">
            {fields.filter((f) => !f.showWhen || form[f.showWhen.field] === f.showWhen.value).map((f) => (
              <Field
                key={f.name}
                field={f}
                value={f.type === 'slideSource'
                  ? form.source !== undefined
                    ? form.source
                    : form.sourceType ? { type: form.sourceType, id: String(form.sourceId) } : null
                  : form[f.name]}
                onChange={change(f.name)}
                onSelectSource={(values) => setForm((current) => current && ({ ...current, ...values }))}
              />
            ))}
          </div>
          <div className="flex flex-wrap gap-3 border-t border-stone-100 pt-4">
            <button className="btn">Save</button>
            <button type="button" className="rounded-full px-5 py-3 font-medium text-stone-600 transition hover:bg-mist" onClick={() => setForm(null)}>Cancel</button>
          </div>
        </form>
      )}

      {!data ? <Status loading={loading} error={error} /> : items.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-leaf/25 bg-white px-6 py-14 text-center">
          <p className="font-display text-2xl text-leaf">Nothing here yet.</p>
          <p className="mt-2 text-stone-500">Add your first item to get started.</p>
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {items.map((item) => (
            <article key={item._id} className="flex min-w-0 items-center gap-4 rounded-3xl border border-stone-200 bg-white p-4 shadow-sm">
              {item.coverImage ? (
                <img src={item.coverImage} alt="" className="h-20 w-24 shrink-0 rounded-2xl object-cover" />
              ) : (
                <div className="flex h-20 w-24 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-leaf/15 to-sun/15 text-xs font-medium text-leaf/70">No cover</div>
              )}
              <div className="min-w-0 flex-1">
                <h3 className="truncate font-semibold text-leaf">{item[nameKey]}</h3>
                <p className="mt-1 text-sm text-stone-500">{item.isPublished ? 'Published' : 'Hidden from site'}</p>
              </div>
              <div className="flex shrink-0 flex-col gap-2">
                <button className="rounded-full bg-mist px-4 py-1.5 text-sm font-medium text-leaf transition hover:bg-leaf/10"
                  onClick={() => { setForm(item); setNote(''); }}>Edit</button>
                <button className="rounded-full px-4 py-1.5 text-sm font-medium text-red-700 transition hover:bg-red-50"
                  onClick={() => remove(item)}>Delete</button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
