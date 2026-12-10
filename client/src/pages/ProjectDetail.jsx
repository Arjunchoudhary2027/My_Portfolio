import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, Github } from 'lucide-react';
import { publicApi } from '../services/endpoints';
import { errorMessage } from '../services/api';
import { formatMonthYear } from '../utils/format';
import Seo from '../components/ui/Seo';
import Markdown from '../components/ui/Markdown';
import ProjectCard from '../components/ui/ProjectCard';
import { PageSkeleton } from '../components/ui/Skeleton';
import ErrorState from '../components/ui/ErrorState';
import NotFound from './NotFound';

const Section = ({ title, children }) => (children ? (
  <section className="mt-12"><h2 className="text-2xl font-bold">{title}</h2><div className="mt-3">{children}</div></section>
) : null);

export default function ProjectDetail() {
  const { slug } = useParams();
  const [state, setState] = useState({ loading: true, error: '', status: 0, project: null });

  useEffect(() => {
    let live = true;
    setState({ loading: true, error: '', status: 0, project: null });
    publicApi.project(slug)
      .then((r) => live && setState({ loading: false, error: '', status: 200, project: r.data }))
      .catch((e) => live && setState({ loading: false, error: errorMessage(e), status: e.response?.status || 0, project: null }));
    return () => { live = false; };
  }, [slug]);

  if (state.loading) return <PageSkeleton />;
  if (state.status === 404) return <NotFound />;
  if (state.error) return <div className="container-x py-32"><ErrorState message={state.error} /></div>;
  const p = state.project;

  return (
    <article className="container-x max-w-4xl pb-24 pt-28">
      <Seo title={p.title} description={p.summary} image={p.thumbnail?.url} path={`/projects/${p.slug}`} />
      <Link to="/projects" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg"><ArrowLeft className="h-4 w-4" /> All projects</Link>
      <p className="mt-6 text-sm text-muted">{p.category}{p.completedAt && ` · Completed ${formatMonthYear(p.completedAt)}`}</p>
      <h1 className="mt-2 text-4xl font-bold sm:text-5xl">{p.title}</h1>
      <p className="mt-4 text-lg text-muted">{p.summary}</p>
      <div className="mt-6 flex flex-wrap gap-3">
        {p.githubUrl && <a className="btn-outline" href={p.githubUrl} target="_blank" rel="noopener noreferrer"><Github className="h-4 w-4" /> View code</a>}
        {p.liveUrl && <a className="btn-primary" href={p.liveUrl} target="_blank" rel="noopener noreferrer"><ArrowUpRight className="h-4 w-4" /> Live demo</a>}
      </div>
      {p.thumbnail?.url && <img src={p.thumbnail.url} alt={`${p.title} preview`} className="mt-10 w-full rounded-2xl border border-line" />}

      <Section title="Overview"><Markdown>{p.description}</Markdown></Section>
      <Section title="Problem"><Markdown>{p.problem}</Markdown></Section>
      <Section title="Solution"><Markdown>{p.solution}</Markdown></Section>
      <Section title="Architecture"><Markdown>{p.architecture}</Markdown></Section>
      {p.features?.length > 0 && <Section title="Key features"><ul className="grid gap-2 sm:grid-cols-2">{p.features.map((f) => <li key={f} className="card px-4 py-3 text-sm">{f}</li>)}</ul></Section>}
      {p.technologies?.length > 0 && <Section title="Technologies"><ul className="flex flex-wrap gap-2">{p.technologies.map((t) => <li key={t} className="chip !text-fg">{t}</li>)}</ul></Section>}
      {p.screenshots?.length > 0 && <Section title="Screenshots"><div className="grid gap-4 sm:grid-cols-2">{p.screenshots.map((s) => <img key={s.url} src={s.url} loading="lazy" alt={`${p.title} screenshot`} className="rounded-xl border border-line" />)}</div></Section>}
      <Section title="Challenges faced"><Markdown>{p.challenges}</Markdown></Section>
      <Section title="Future improvements"><Markdown>{p.futureImprovements}</Markdown></Section>

      {p.related?.length > 0 && (
        <section className="mt-16"><h2 className="mb-5 text-2xl font-bold">More in {p.category}</h2>
          <div className="grid gap-5 md:grid-cols-2">{p.related.slice(0, 2).map((r) => <ProjectCard key={r._id} project={r} />)}</div></section>
      )}
    </article>
  );
}
