import { useEffect, useState } from 'react';
import { api, errorText } from '../../api';

export default function PrivateProof({ url }) {
  const [proof, setProof] = useState(null);
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => () => {
    if (proof?.objectUrl) URL.revokeObjectURL(proof.objectUrl);
  }, [proof]);

  const view = async () => {
    setLoading(true);
    setNote('');
    try {
      const { data } = await api.get(url, { responseType: 'blob' });
      setProof({ objectUrl: URL.createObjectURL(data), type: data.type });
    } catch (error) {
      setNote(errorText(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button type="button" className="text-sm font-medium text-leaf underline disabled:opacity-50"
        onClick={view} disabled={loading}>
        {loading ? 'Loading proof…' : 'View ID proof'}
      </button>
      {note && <p role="status" className="mt-1 text-xs text-red-700">{note}</p>}
      {proof && (
        <div role="dialog" aria-modal="true" aria-label="Private ID proof"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          onClick={(event) => { if (event.target === event.currentTarget) setProof(null); }}>
          <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white p-3 shadow-2xl">
            <div className="flex justify-end pb-2">
              <button type="button" className="rounded-full bg-mist px-4 py-2 text-sm font-medium text-leaf"
                onClick={() => setProof(null)}>Close</button>
            </div>
            {proof.type === 'application/pdf' ? (
              <iframe title="Private ID proof document" src={proof.objectUrl} className="h-[75vh] w-full" />
            ) : (
              <img src={proof.objectUrl} alt="Private ID proof" className="max-h-[75vh] w-full object-contain" />
            )}
          </div>
        </div>
      )}
    </>
  );
}
