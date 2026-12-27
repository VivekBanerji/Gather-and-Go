import { useState } from 'react';
import { api, errorText, useFetch } from '../../api';
import MediaUploader from '../../components/forms/MediaUploader.jsx';
import Status from '../../components/Status.jsx';

export default function AboutSettings() {
  const { data, loading, error, reload } = useFetch('/content/about');
  const [image, setImage] = useState(null);
  const [note, setNote] = useState('');
  const preview = image ?? data?.image;

  const save = async (e) => {
    e.preventDefault();
    try {
      await api.put('/content/about', { image });
      setImage(null);
      setNote('About photo saved.');
      reload();
    } catch (err) {
      setNote(errorText(err));
    }
  };

  if (!data) return <Status loading={loading} error={error} />;

  return (
    <section className="mx-auto max-w-4xl">
      <div className="mb-6">
        <p className="text-sm font-semibold tracking-[0.18em] text-sun uppercase">Make it yours</p>
        <h2 className="mt-1 font-display text-4xl text-leaf">About page</h2>
        <p className="mt-2 text-stone-600">Choose the photo visitors see alongside your story.</p>
      </div>

      <form onSubmit={save} className="grid gap-6 rounded-3xl border border-stone-200 bg-white p-5 shadow-sm md:grid-cols-[1.1fr_.9fr] md:p-7">
        <div className="flex min-h-64 items-center justify-center overflow-hidden rounded-2xl bg-linear-to-br from-leaf/10 to-sun/10">
          {preview ? (
            <img src={preview} alt="About page preview" className="h-full max-h-[28rem] w-full object-cover" />
          ) : (
            <p className="px-6 text-center font-display text-2xl text-leaf/70">Your story photo will appear here</p>
          )}
        </div>
        <div className="flex flex-col justify-center gap-4">
          <div>
            <p className="font-semibold text-leaf">About photo</p>
            <p className="mt-1 text-sm leading-relaxed text-stone-500">Use a clear landscape or team photo. JPG, PNG or WebP, up to 10 MB.</p>
          </div>
          <MediaUploader imagesOnly onUploaded={(media) => { setImage(media.url); setNote(''); }} />
          {preview && (
            <button type="button" className="self-start text-sm font-medium text-red-700 hover:underline"
              onClick={() => { setImage(''); setNote(''); }}>
              Remove photo
            </button>
          )}
          <div className="mt-2 flex flex-wrap items-center gap-3 border-t border-stone-100 pt-4">
            <button className="btn" disabled={image === null}>Save photo</button>
            <p role="status" className="text-sm text-stone-600">{note}</p>
          </div>
        </div>
      </form>
    </section>
  );
}
