import { useRef, useState } from 'react';
import { toast } from 'sonner';
import { FileText, Loader2, Upload, X } from 'lucide-react';
import { adminApi } from '../../services/endpoints';
import { errorMessage } from '../../services/api';

/** Controlled uploader. value: {url, publicId} | null (single) or an array (multiple). */
export default function AssetUpload({ value, onChange, multiple = false, kind = 'image', id }) {
  const input = useRef(null);
  const [busy, setBusy] = useState(false);
  const items = multiple ? value || [] : value?.url ? [value] : [];
  const accept = kind === 'resume' ? 'application/pdf' : 'image/jpeg,image/png,image/webp,image/gif';

  const pick = async (e) => {
    const files = [...e.target.files];
    e.target.value = '';
    if (!files.length) return;
    setBusy(true);
    try {
      const uploaded = [];
      for (const file of files) uploaded.push((await adminApi.upload(file, kind)).data); // sequential keeps order and limits load
      onChange(multiple ? [...items, ...uploaded] : uploaded[0]);
      toast.success(multiple ? 'Images uploaded' : 'File uploaded');
    } catch (err) {
      toast.error(errorMessage(err, 'Upload failed'));
    } finally {
      setBusy(false);
    }
  };

  const remove = (i) => onChange(multiple ? items.filter((_, idx) => idx !== i) : null);

  return (
    <div>
      <div className="flex flex-wrap gap-3">
        {items.map((a, i) => (
          <div key={a.url} className="group relative">
            {kind === 'resume'
              ? <a href={a.url} target="_blank" rel="noopener noreferrer" className="flex h-20 items-center gap-2 rounded-xl border border-line bg-raised px-4 text-sm hover:border-violet"><FileText className="h-5 w-5 text-cyan" />{a.name || 'Current resume'}</a>
              : <img src={a.url} alt="" className="h-20 w-28 rounded-xl border border-line object-cover" />}
            <button type="button" onClick={() => remove(i)} aria-label="Remove file" className="absolute -right-2 -top-2 grid h-6 w-6 place-items-center rounded-full border border-line bg-surface text-muted hover:text-red-400"><X className="h-3.5 w-3.5" /></button>
          </div>
        ))}
        {(multiple || items.length === 0) && (
          <button type="button" id={id} onClick={() => input.current?.click()} disabled={busy}
            className="grid h-20 min-w-28 place-items-center rounded-xl border border-dashed border-line px-4 text-sm text-muted transition hover:border-violet hover:text-fg disabled:opacity-60">
            {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <span className="flex items-center gap-2"><Upload className="h-4 w-4" />{kind === 'resume' ? 'Upload PDF' : multiple ? 'Add images' : 'Upload image'}</span>}
          </button>
        )}
        {!multiple && items.length === 1 && (
          <button type="button" className="btn-outline btn-sm self-center" onClick={() => input.current?.click()} disabled={busy}>{busy ? 'Uploading' : 'Replace'}</button>
        )}
      </div>
      <input ref={input} type="file" className="sr-only" accept={accept} multiple={multiple} onChange={pick} tabIndex={-1} />
    </div>
  );
}
