import { useState } from 'react';
import axios from 'axios';
import { api, errorText } from '../../api';

export default function MediaUploader({ onUploaded, imagesOnly = false, privateOnly = false }) {
  const [note, setNote] = useState('');

  const upload = async (e) => {
    const input = e.target;
    const file = input.files[0];
    if (!file) return;
    try {
      setNote('Uploading…');
      const { data } = await api.post(
        privateOnly ? '/uploads/id-proof' : '/uploads/presign',
        { contentType: file.type, size: file.size },
      );
      // Plain axios: the admin token must not be sent to R2
      await axios.put(data.uploadUrl, file, {
        headers: { 'Content-Type': file.type },
        onUploadProgress: (p) => setNote(`Uploading ${Math.round((p.loaded / file.size) * 100)}%`),
      });
      onUploaded({
        url: privateOnly ? data.privateUrl : data.publicUrl,
        type: file.type.startsWith('video') ? 'video' : privateOnly ? 'private' : 'image',
      });
      setNote('Uploaded. Press Save to keep it.');
    } catch (err) {
      setNote(errorText(err));
    }
    input.value = '';
  };

  return (
    <div>
      <input type="file" onChange={upload}
        accept={privateOnly ? 'image/jpeg,image/png,image/webp,application/pdf' :
          imagesOnly ? 'image/jpeg,image/png,image/webp' : 'image/jpeg,image/png,image/webp,video/mp4,video/webm'} />
      <p className="text-sm" role="status">{note}</p>
    </div>
  );
}
