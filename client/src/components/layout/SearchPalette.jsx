import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Loader2 } from 'lucide-react';
import Modal from '../ui/Modal';
import { publicApi } from '../../services/endpoints';
import { useDebounce } from '../../hooks';

export default function SearchPalette({ open, onClose }) {
  const [q, setQ] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const debounced = useDebounce(q, 250);
  const navigate = useNavigate();
  const input = useRef(null);

  useEffect(() => { if (open) setTimeout(() => input.current?.focus(), 50); else { setQ(''); setResults([]); } }, [open]);

  useEffect(() => {
    if (debounced.trim().length < 2) { setResults([]); return undefined; }
    let live = true;
    setLoading(true);
    publicApi.search(debounced.trim()).then((r) => live && setResults(r.data)).catch(() => live && setResults([])).finally(() => live && setLoading(false));
    return () => { live = false; };
  }, [debounced]);

  const go = (to) => {
    onClose();
    if (to.startsWith('/#')) { navigate('/'); setTimeout(() => document.getElementById(to.slice(2))?.scrollIntoView({ behavior: 'smooth' }), 80); }
    else navigate(to);
  };

  return (
    <Modal open={open} onClose={onClose} title="Search">
      <label className="relative block">
        <span className="sr-only">Search projects, articles and skills</span>
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
        <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search projects, articles and skills" className="input pl-10" />
        {loading && <Loader2 className="absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-muted" />}
      </label>
      <ul className="mt-4 max-h-80 space-y-1 overflow-y-auto scrollbar-thin" aria-live="polite">
        {results.map((r) => (
          <li key={`${r.type}-${r.to}-${r.title}`}>
            <button onClick={() => go(r.to)} className="flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-raised">
              <span className="chip mt-0.5 shrink-0">{r.type}</span>
              <span className="min-w-0">
                <span className="block truncate font-medium">{r.title}</span>
                {r.description && <span className="block truncate text-sm text-muted">{r.description}</span>}
              </span>
            </button>
          </li>
        ))}
        {!loading && debounced.trim().length >= 2 && results.length === 0 && <li className="px-3 py-6 text-center text-sm text-muted">No results for “{debounced}”. Try a technology or project name.</li>}
        {debounced.trim().length < 2 && <li className="px-3 py-6 text-center text-sm text-muted">Type at least 2 characters. Tip: press Ctrl+K anywhere.</li>}
      </ul>
    </Modal>
  );
}
