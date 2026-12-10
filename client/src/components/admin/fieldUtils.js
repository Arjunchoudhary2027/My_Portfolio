// Converts between API documents and react-hook-form values for every supported field type.
const emptyAsset = { url: '', publicId: '' };

export function toFormValues(fields, doc = {}) {
  const v = {};
  for (const f of fields) {
    if (f.type === 'heading') continue;
    const raw = doc?.[f.name];
    switch (f.type) {
      case 'tags': v[f.name] = (raw || []).join(', '); break;
      case 'lines': v[f.name] = (raw || []).join('\n'); break;
      case 'records': v[f.name] = (raw || []).map((r) => f.keys.map((k) => r[k] || '').join(' | ')).join('\n'); break;
      case 'date': v[f.name] = raw ? String(raw).slice(0, 10) : ''; break;
      case 'checkbox': v[f.name] = raw ?? f.default ?? false; break;
      case 'number': v[f.name] = raw ?? f.default ?? ''; break;
      case 'image': case 'file': v[f.name] = raw?.url ? raw : null; break;
      case 'images': v[f.name] = raw || []; break;
      default: v[f.name] = raw ?? f.default ?? '';
    }
  }
  return v;
}

export function toPayload(fields, values) {
  const out = {};
  for (const f of fields) {
    if (f.type === 'heading') continue;
    const val = values[f.name];
    switch (f.type) {
      case 'tags': out[f.name] = String(val || '').split(',').map((s) => s.trim()).filter(Boolean); break;
      case 'lines': out[f.name] = String(val || '').split('\n').map((s) => s.trim()).filter(Boolean); break;
      case 'records':
        out[f.name] = String(val || '').split('\n').map((l) => l.trim()).filter(Boolean).map((line) => {
          const parts = line.split('|').map((s) => s.trim());
          return Object.fromEntries(f.keys.map((k, i) => [k, parts[i] || '']));
        });
        break;
      case 'date': out[f.name] = val || null; break;
      case 'number': out[f.name] = val === '' || val === null || Number.isNaN(Number(val)) ? (f.default ?? 0) : Number(val); break;
      case 'image': case 'file': out[f.name] = val?.url ? { url: val.url, publicId: val.publicId || '', name: val.name || '' } : emptyAsset; break;
      case 'images': out[f.name] = (val || []).map((a) => ({ url: a.url, publicId: a.publicId || '' })); break;
      default: out[f.name] = typeof val === 'string' ? val.trim() : val;
    }
  }
  return out;
}
