import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { publicApi } from '../services/endpoints';
import { errorMessage } from '../services/api';
import { useDebounce } from '../hooks';
import Seo from '../components/ui/Seo';
import PostCard from '../components/ui/PostCard';
import { CardsSkeleton } from '../components/ui/Skeleton';
import ErrorState from '../components/ui/ErrorState';
import EmptyState from '../components/ui/EmptyState';

export default function BlogPage() {
  const [q, setQ] = useState('');
  const dq = useDebounce(q);
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const [tick, setTick] = useState(0);
  const [state, setState] = useState({ loading: true, error: '', items: [], meta: {} });

  useEffect(() => { setPage(1); }, [dq, category]);

  useEffect(() => {
    let live = true;
    setState((s) => ({ ...s, loading: true, error: '' }));
    publicApi.posts({ page, ...(dq && { q: dq }), ...(category && { category }) })
      .then((r) => live && setState({ loading: false, error: '', items: r.data, meta: r.meta }))
      .catch((e) => live && setState((s) => ({ ...s, loading: false, error: errorMessage(e) })));
    return () => { live = false; };
  }, [dq, category, page, tick]);

  const cats = state.meta.categories || [];

  return (
    <div className="container-x pb-24 pt-32">
      <Seo title="Blog" description="Technical articles on web development." path="/blog" />
      <h1 className="text-4xl font-bold sm:text-5xl">Blog</h1>
      <p className="mt-3 max-w-xl text-muted">Technical notes on building with the MERN stack.</p>
      <label className="relative mt-8 block max-w-md">
        <span className="sr-only">Search articles</span>
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
        <input className="input pl-10" placeholder="Search articles" value={q} onChange={(e) => setQ(e.target.value)} />
      </label>
      {cats.length > 0 && (
        <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Categories">
          {['', ...cats].map((c) => (
            <button key={c || 'all'} aria-pressed={category === c} onClick={() => setCategory(c)}
              className={`rounded-full border px-4 py-2 text-sm transition ${category === c ? 'border-transparent bg-gradient-brand font-medium text-[#0c0d12]' : 'border-line text-muted hover:text-fg'}`}>{c || 'All'}</button>
          ))}
        </div>
      )}
      <div className="mt-8">
        {state.loading ? <CardsSkeleton /> : state.error ? <ErrorState message={state.error} onRetry={() => setTick((t) => t + 1)} />
          : state.items.length === 0 ? <EmptyState title="No articles yet">{dq || category ? 'Nothing matches your search.' : 'New articles will appear here once published.'}</EmptyState>
          : <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{state.items.map((p) => <PostCard key={p._id} post={p} />)}</div>}
      </div>
      {state.meta.pages > 1 && (
        <div className="mt-10 flex items-center justify-center gap-3">
          <button className="btn-outline" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</button>
          <span className="text-sm text-muted">Page {page} of {state.meta.pages}</span>
          <button className="btn-outline" disabled={page >= state.meta.pages} onClick={() => setPage((p) => p + 1)}>Next</button>
        </div>
      )}
    </div>
  );
}
