import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight, Github, Star } from 'lucide-react';
import { formatMonthYear } from '../../utils/format';

export default function ProjectCard({ project }) {
  const { title, slug, summary, thumbnail, technologies = [], category, githubUrl, liveUrl, featured, completedAt } = project;
  return (
    <motion.article layout className="card group flex flex-col overflow-hidden transition hover:border-violet/50">
      <Link to={`/projects/${slug}`} className="relative block aspect-[16/10] overflow-hidden bg-raised" aria-label={`View ${title}`}>
        {thumbnail?.url ? (
          <img src={thumbnail.url} alt="" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]" />
        ) : (
          <div className="grid h-full place-items-center bg-gradient-brand/10 font-display text-4xl font-bold text-gradient">{title.slice(0, 2)}</div>
        )}
        {featured && (
          <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-bg/80 px-2.5 py-1 text-xs font-medium backdrop-blur">
            <Star className="h-3 w-3 fill-violet text-violet" aria-hidden="true" /> Featured
          </span>
        )}
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 text-xs text-muted">
          <span>{category}</span>
          {completedAt && <time dateTime={completedAt}>{formatMonthYear(completedAt)}</time>}
        </div>
        <h3 className="mt-2 text-xl font-bold">
          <Link to={`/projects/${slug}`} className="hover:text-violet">{title}</Link>
        </h3>
        <p className="mt-2 line-clamp-3 text-sm text-muted">{summary}</p>
        <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Technologies">
          {technologies.slice(0, 5).map((t) => <li key={t} className="chip">{t}</li>)}
          {technologies.length > 5 && <li className="chip">+{technologies.length - 5}</li>}
        </ul>
        <div className="mt-auto flex items-center gap-2 pt-5">
          {githubUrl && <a className="btn-outline btn-sm" href={githubUrl} target="_blank" rel="noopener noreferrer"><Github className="h-4 w-4" /> Code</a>}
          {liveUrl && <a className="btn-outline btn-sm" href={liveUrl} target="_blank" rel="noopener noreferrer"><ArrowUpRight className="h-4 w-4" /> Live demo</a>}
          <Link to={`/projects/${slug}`} className="btn-ghost btn-sm ml-auto">Details</Link>
        </div>
      </div>
    </motion.article>
  );
}
