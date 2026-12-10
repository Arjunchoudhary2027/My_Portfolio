import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { publicApi } from '../services/endpoints';
import { errorMessage } from '../services/api';
import { useDebounce } from '../hooks';
import Seo from '../components/ui/Seo';
import ProjectCard from '../components/ui/ProjectCard';
import { FilterTabs } from '../components/sections/Projects';
import { CardsSkeleton } from '../components/ui/Skeleton';
import ErrorState from '../components/ui/ErrorState';
import EmptyState from '../components/ui/EmptyState';

export default function ProjectsPage() {
  const [filter, setFilter] = useState('All Projects');
  const [q, setQ] = useState('');
  const dq = useDebounce(q);
  const [state, setState] = useState({ loading: true, error: '', items: [] });
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let live = true;
    setState((s) => ({ ...s, loading: true, error: '' }));
    publicApi.projects({ ...(filter !== 'All Projects' && { category: filter }), ...(dq && { q: dq }) })
      .then((r) => live && setState({ loading: false, error: '', items: r.data }))
      .catch((e) => live && setState({ loading: false, error: errorMessage(e), items: [] }));
    return () => { live = false; };
  }, [filter, dq, tick]);

  return (
    <div className="container-x pb-24 pt-32">
      <Seo title="Projects" description="Projects built with the MERN stack." path="/projects" />
      <h1 className="text-4xl font-bold sm:text-5xl">Projects</h1>
      <p className="mt-3 max-w-xl text-muted">Search by name or technology, or filter by category.</p>
      <label className="relative mt-8 block max-w-md">
        <span className="sr-only">Search projects</span>
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
        <input className="input pl-10" placeholder="Search projects or technologies" value={q} onChange={(e) => setQ(e.target.value)} />
      </label>
      <div className="mt-6"><FilterTabs value={filter} onChange={setFilter} /></div>
      {state.loading ? <CardsSkeleton /> : state.error ? <ErrorState message={state.error} onRetry={() => setTick((t) => t + 1)} />
        : state.items.length === 0 ? <EmptyState title="No projects match">Try a different search or category.</EmptyState>
        : <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{state.items.map((p) => <ProjectCard key={p._id} project={p} />)}</div>}
    </div>
  );
}
