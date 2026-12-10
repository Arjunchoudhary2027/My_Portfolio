import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { ArrowLeft, Clock, Facebook, Link as LinkIcon, Linkedin, Twitter } from 'lucide-react';
import { publicApi } from '../services/endpoints';
import { errorMessage } from '../services/api';
import { formatDate } from '../utils/format';
import Seo from '../components/ui/Seo';
import Markdown from '../components/ui/Markdown';
import PostCard from '../components/ui/PostCard';
import { PageSkeleton } from '../components/ui/Skeleton';
import ErrorState from '../components/ui/ErrorState';
import NotFound from './NotFound';

export default function BlogPost() {
  const { slug } = useParams();
  const [state, setState] = useState({ loading: true, error: '', status: 0, post: null });

  useEffect(() => {
    let live = true;
    setState({ loading: true, error: '', status: 0, post: null });
    publicApi.post(slug)
      .then((r) => live && setState({ loading: false, error: '', status: 200, post: r.data }))
      .catch((e) => live && setState({ loading: false, error: errorMessage(e), status: e.response?.status || 0, post: null }));
    return () => { live = false; };
  }, [slug]);

  if (state.loading) return <PageSkeleton />;
  if (state.status === 404) return <NotFound />;
  if (state.error) return <div className="container-x py-32"><ErrorState message={state.error} /></div>;
  const p = state.post;
  const url = encodeURIComponent(window.location.href);
  const text = encodeURIComponent(p.title);
  const copy = async () => { try { await navigator.clipboard.writeText(window.location.href); toast.success('Link copied'); } catch { toast.error('Could not copy the link'); } };

  return (
    <article className="container-x max-w-3xl pb-24 pt-28">
      <Seo title={p.title} description={p.excerpt} image={p.featuredImage?.url} path={`/blog/${p.slug}`} type="article" />
      <Link to="/blog" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg"><ArrowLeft className="h-4 w-4" /> All articles</Link>
      <p className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
        <span>{p.category}</span><time dateTime={p.publishedAt}>{formatDate(p.publishedAt)}</time>
        <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{p.readingTime} min read</span>
      </p>
      <h1 className="mt-3 text-4xl font-bold leading-tight sm:text-5xl">{p.title}</h1>
      {p.featuredImage?.url && <img src={p.featuredImage.url} alt="" className="mt-8 w-full rounded-2xl border border-line" />}
      <Markdown className="mt-10 prose-lg">{p.content}</Markdown>
      {p.tags?.length > 0 && <ul className="mt-8 flex flex-wrap gap-2">{p.tags.map((t) => <li key={t} className="chip">#{t}</li>)}</ul>}

      <div className="mt-10 flex flex-wrap items-center gap-2 border-t border-line pt-6">
        <span className="mr-2 text-sm text-muted">Share</span>
        <a className="btn-outline btn-sm" href={`https://twitter.com/intent/tweet?url=${url}&text=${text}`} target="_blank" rel="noopener noreferrer" aria-label="Share on X"><Twitter className="h-4 w-4" /></a>
        <a className="btn-outline btn-sm" href={`https://www.linkedin.com/sharing/share-offsite/?url=${url}`} target="_blank" rel="noopener noreferrer" aria-label="Share on LinkedIn"><Linkedin className="h-4 w-4" /></a>
        <a className="btn-outline btn-sm" href={`https://www.facebook.com/sharer/sharer.php?u=${url}`} target="_blank" rel="noopener noreferrer" aria-label="Share on Facebook"><Facebook className="h-4 w-4" /></a>
        <button className="btn-outline btn-sm" onClick={copy} aria-label="Copy link"><LinkIcon className="h-4 w-4" /></button>
      </div>

      {p.related?.length > 0 && (
        <section className="mt-16"><h2 className="mb-5 text-2xl font-bold">Related articles</h2>
          <div className="grid gap-5 sm:grid-cols-2">{p.related.slice(0, 2).map((r) => <PostCard key={r._id} post={r} />)}</div></section>
      )}
    </article>
  );
}
