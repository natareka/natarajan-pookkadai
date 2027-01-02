import { useRef, useState } from 'react';
import { Camera, Loader2 } from 'lucide-react';
import api, { getMediaUrl } from '../services/api';
import { compressImageFile } from '../utils/compressImage';

export default function CirclePhotoFrame({
  member,
  size = 'lg',
  allowUpload = false,
  onUploaded,
  uploadLabel = 'Upload Photo',
}) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);

  const sizeClass =
    size === 'xl'
      ? 'w-44 h-44 sm:w-52 sm:h-52'
      : size === 'sm'
        ? 'w-20 h-20'
        : 'w-36 h-36 sm:w-44 sm:h-44';

  const initials = (member?.nameEn || 'NP')
    .replace('Shri. ', '')
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const compressed = await compressImageFile(file, {
        maxWidth: 600,
        maxHeight: 600,
        quality: 0.84,
      });
      const fd = new FormData();
      fd.append('photo', compressed);
      const { data } = await api.post(`/settings/family-photo/${member.key}`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (onUploaded) onUploaded(data.settings, data.photoUrl);
    } catch (err) {
      alert(err.response?.data?.error || 'Photo upload failed. Make sure backend & MongoDB are running.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <div className={`floral-ring ${sizeClass} relative group`}>
        <div className="w-full h-full rounded-full overflow-hidden bg-gradient-to-br from-rose-900 via-orange-700 to-amber-500 flex items-center justify-center border-4 border-white shadow-inner">
          {member?.photoUrl ? (
            <img
              src={getMediaUrl(member.photoUrl)}
              alt={member.nameEn}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="text-center text-amber-100 select-none">
              <div className="font-tamil font-extrabold text-3xl sm:text-4xl drop-shadow">{initials}</div>
              <div className="text-[10px] opacity-85 uppercase tracking-widest mt-0.5">Circle Photo</div>
            </div>
          )}
        </div>

        {allowUpload && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="absolute bottom-1 right-1 p-2.5 rounded-full bg-rose-700 hover:bg-rose-800 text-white border-2 border-white shadow-lg transition hover:scale-110"
            title={uploadLabel}
          >
            {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Camera className="w-4 h-4" />}
          </button>
        )}
      </div>

      {allowUpload && (
        <>
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFile}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="text-xs font-bold px-3.5 py-1.5 rounded-full bg-amber-100 hover:bg-amber-200 text-rose-950 border border-amber-400 transition flex items-center gap-1.5"
          >
            <Camera className="w-3.5 h-3.5" />
            {uploading ? 'Uploading...' : uploadLabel}
          </button>
        </>
      )}
    </div>
  );
}
