import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Eye, FolderGit2, Mail, Sparkles, Users } from 'lucide-react';
import { adminApi } from '../../services/endpoints';
import { errorMessage } from '../../services/api';
import { formatDate } from '../../utils/format';
import { Skeleton } from '../../components/ui/Skeleton';
import ErrorState from '../../components/ui/ErrorState';

export default function Dashboard() {
  const [state, setState] = useState({ loading: true, error: '', data: null });
  const load = () => {
    setState({ loading: true, error: '', data: null });
    adminApi.dashboard().then((r) => setState({ loading: false, error: '', data: r.data })).catch((e) => setState({ loading: false, error: errorMessage(e), data: null }));
  };
  useEffect(load, []);

  if (state.loading) return <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{[0, 1, 2, 3, 4, 5].map((i) => <Skeleton key={i} className="h-28" />)}</div>;
  if (state.error) return <ErrorState message={state.error} onRetry={load} />;
  const { counts: c, recentMessages } = state.data;

  const cards = [
    { label: 'Projects', value: c.projects, icon: FolderGit2, to: '/admin/projects' },
    { label: 'Skills', value: c.skills, icon: Sparkles, to: '/admin/skills' },
    { label: 'Blog posts', value: c.posts, note: `${c.publishedPosts} published`, icon: BookOpen, to: '/admin/blog' },
    { label: 'Messages', value: c.messages, note: `${c.unread} unread`, icon: Mail, to: '/admin/messages' },
    { label: 'Subscribers', value: c.subscribers, icon: Users, to: '/admin/subscribers' },
    { label: 'Page views, last 7 days', value: c.views7d, icon: Eye, to: '/admin/analytics' },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <p className="mt-1 text-sm text-muted">A quick look at your portfolio.</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((k) => (
          <Link key={k.label} to={k.to} className="card flex items-center gap-4 p-5 transition hover:border-violet/50">
            <span className="grid h-12 w-12 place-items-center rounded-xl bg-raised text-violet"><k.icon className="h-5 w-5" aria-hidden="true" /></span>
            <div><p className="font-display text-3xl font-bold">{k.value}</p><p className="text-sm text-muted">{k.label}{k.note && ` · ${k.note}`}</p></div>
          </Link>
        ))}
      </div>
      <section className="card mt-8 p-5">
        <div className="mb-4 flex items-center justify-between"><h2 className="font-display text-lg font-bold">Recent messages</h2><Link to="/admin/messages" className="btn-ghost btn-sm">View all</Link></div>
        {recentMessages.length === 0 ? <p className="py-6 text-center text-sm text-muted">No messages yet. They will show up here when someone uses your contact form.</p> : (
          <ul className="divide-y divide-line">
            {recentMessages.map((m) => (
              <li key={m._id} className="py-3">
                <p className="flex items-center gap-2 text-sm font-medium">{!m.read && <span className="h-2 w-2 rounded-full bg-cyan" aria-label="Unread" />}{m.name}<span className="font-normal text-muted">· {formatDate(m.createdAt)}</span></p>
                <p className="mt-0.5 line-clamp-1 text-sm text-muted">{m.message}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
