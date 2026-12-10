import { useEffect, useState } from 'react';
import { ExternalLink, GitFork, Github, Star, Trophy } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { publicApi } from '../../services/endpoints';
import SectionHeading from '../ui/SectionHeading';
import Reveal from '../ui/Reveal';
import { Skeleton } from '../ui/Skeleton';

const levelClass = ['bg-raised', 'bg-violet/30', 'bg-violet/50', 'bg-blue/70', 'bg-cyan'];
const levelOf = (n, max) => (n === 0 ? 0 : Math.min(4, Math.ceil((n / Math.max(max, 1)) * 4)));

function Calendar({ data }) {
  const max = Math.max(...data.weeks.flat().map((d) => d.count));
  return (
    <div>
      <p className="mb-3 text-sm text-muted"><strong className="text-fg">{data.total}</strong> contributions in the last year</p>
      <div className="overflow-x-auto pb-2 scrollbar-thin" role="img" aria-label={`GitHub contribution calendar: ${data.total} contributions in the last year`}>
        <div className="flex w-max gap-[3px]">
          {data.weeks.map((w, i) => (
            <div key={i} className="flex flex-col gap-[3px]">
              {w.map((d) => <span key={d.date} title={`${d.count} on ${d.date}`} className={`h-[11px] w-[11px] rounded-[3px] ${levelClass[levelOf(d.count, max)]}`} />)}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const Records = ({ title, items, icon: Icon }) => (items?.length ? (
  <div className="card p-5">
    <h3 className="mb-3 flex items-center gap-2 font-display text-lg font-bold"><Icon className="h-5 w-5 text-violet" aria-hidden="true" />{title}</h3>
    <ul className="space-y-3">
      {items.map((r, i) => (
        <li key={i} className="text-sm">
          <p className="font-medium">{r.url ? <a className="inline-flex items-center gap-1 hover:text-cyan" href={r.url} target="_blank" rel="noopener noreferrer">{r.title || r.label}<ExternalLink className="h-3 w-3" /></a> : (r.title || r.label)}{r.value && <span className="ml-2 font-mono text-cyan">{r.value}</span>}</p>
          {r.description && <p className="text-muted">{r.description}</p>}
        </li>
      ))}
    </ul>
  </div>
) : null);

export default function Coding() {
  const { data } = usePortfolio();
  const { profile: p } = data;
  const [gh, setGh] = useState({ status: p.github ? 'loading' : 'none', data: null });

  useEffect(() => {
    if (!p.github) return;
    let live = true;
    publicApi.github().then((r) => live && setGh({ status: 'ok', data: r.data })).catch(() => live && setGh({ status: 'error', data: null }));
    return () => { live = false; };
  }, [p.github]);

  const hasManual = p.codingStats?.length || p.achievements?.length || p.openSource?.length || p.leetcode;
  if (!p.github && !hasManual) return null;

  return (
    <section id="coding" className="section bg-surface/30" aria-labelledby="coding-title">
      <div className="container-x">
        <SectionHeading id="coding-title" title="Coding profiles" subtitle="Live GitHub data plus the stats and achievements I have added myself." />
        <div className="grid gap-6 lg:grid-cols-2">
          {p.github && (
            <Reveal className="card p-6 lg:col-span-2">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="flex items-center gap-2 font-display text-lg font-bold"><Github className="h-5 w-5" aria-hidden="true" /> GitHub</h3>
                <a className="btn-outline btn-sm" href={p.github} target="_blank" rel="noopener noreferrer">Open profile <ExternalLink className="h-3.5 w-3.5" /></a>
              </div>
              {gh.status === 'loading' && <div className="mt-5 space-y-3"><Skeleton className="h-4 w-48" /><Skeleton className="h-28" /></div>}
              {gh.status === 'error' && <p className="mt-4 text-sm text-muted">Live GitHub stats are unavailable right now. The profile link above still works.</p>}
              {gh.status === 'ok' && (
                <div className="mt-5 space-y-6">
                  <p className="text-sm text-muted"><strong className="text-fg">{gh.data.publicRepos}</strong> public repositories · <strong className="text-fg">{gh.data.followers}</strong> followers</p>
                  {gh.data.contributions && <Calendar data={gh.data.contributions} />}
                  {gh.data.topRepos.length > 0 && (
                    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {gh.data.topRepos.map((r) => (
                        <li key={r.name}>
                          <a href={r.url} target="_blank" rel="noopener noreferrer" className="block h-full rounded-xl border border-line p-4 transition hover:border-violet/50 hover:bg-raised">
                            <p className="truncate font-medium">{r.name}</p>
                            <p className="mt-1 line-clamp-2 min-h-[2.5rem] text-sm text-muted">{r.description || 'No description'}</p>
                            <p className="mt-3 flex items-center gap-3 text-xs text-muted">{r.language && <span>{r.language}</span>}<span className="inline-flex items-center gap-1"><Star className="h-3 w-3" />{r.stars}</span><span className="inline-flex items-center gap-1"><GitFork className="h-3 w-3" />{r.forks}</span></p>
                          </a>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </Reveal>
          )}
          {p.leetcode && (
            <Reveal className="card flex items-center justify-between gap-3 p-5">
              <div><h3 className="font-display text-lg font-bold">LeetCode</h3><p className="text-sm text-muted">Problem-solving practice and submissions.</p></div>
              <a className="btn-outline btn-sm shrink-0" href={p.leetcode} target="_blank" rel="noopener noreferrer">View profile <ExternalLink className="h-3.5 w-3.5" /></a>
            </Reveal>
          )}
          <Records title="Coding statistics" items={p.codingStats} icon={Trophy} />
          <Records title="Achievements and badges" items={p.achievements} icon={Trophy} />
          <Records title="Open-source contributions" items={p.openSource} icon={Github} />
        </div>
      </div>
    </section>
  );
}
