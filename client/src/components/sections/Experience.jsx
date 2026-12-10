import { Link } from 'react-router-dom';
import { Briefcase } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { formatMonthYear } from '../../utils/format';
import SectionHeading from '../ui/SectionHeading';
import Reveal from '../ui/Reveal';

const List = ({ title, items }) => (items?.length ? (
  <div className="mt-4"><h4 className="text-sm font-semibold">{title}</h4>
    <ul className="mt-1.5 list-disc space-y-1 pl-5 text-sm text-muted marker:text-violet">{items.map((i) => <li key={i}>{i}</li>)}</ul></div>
) : null);

export default function Experience() {
  const { data } = usePortfolio();
  const { experience, projects } = data;

  return (
    <section id="experience" className="section bg-surface/30" aria-labelledby="exp-title">
      <div className="container-x">
        <SectionHeading id="exp-title" title="Experience"
          subtitle={experience.length ? 'Internships, freelance and professional work.' : 'No employment history is listed yet. This is the hands-on project work behind the portfolio.'} />

        {experience.length > 0 ? (
          <ol className="relative space-y-8 border-l border-line pl-8">
            {experience.map((e) => (
              <Reveal as="li" key={e._id} className="relative">
                <span aria-hidden="true" className="absolute -left-[41px] top-1.5 grid h-5 w-5 place-items-center rounded-full border border-line bg-bg"><span className={`h-2 w-2 rounded-full ${e.current ? 'bg-cyan' : 'bg-violet'}`} /></span>
                <div className="card p-6">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div><h3 className="text-xl font-bold">{e.role}</h3><p className="text-muted">{e.company}{e.location ? `, ${e.location}` : ''}</p></div>
                    <div className="text-right text-sm text-muted"><span className="chip">{e.type}</span>
                      <p className="mt-1.5">{formatMonthYear(e.startDate)} to {e.current ? 'Present' : e.endDate ? formatMonthYear(e.endDate) : ''}</p></div>
                  </div>
                  <List title="Responsibilities" items={e.responsibilities} />
                  <List title="Achievements" items={e.achievements} />
                  {e.technologies?.length > 0 && <ul className="mt-4 flex flex-wrap gap-1.5">{e.technologies.map((t) => <li key={t} className="chip">{t}</li>)}</ul>}
                </div>
              </Reveal>
            ))}
          </ol>
        ) : projects.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2">
            {projects.slice(0, 4).map((p) => (
              <Reveal key={p._id}>
                <Link to={`/projects/${p.slug}`} className="card flex h-full gap-4 p-5 transition hover:border-violet/50">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-raised text-violet"><Briefcase className="h-5 w-5" aria-hidden="true" /></span>
                  <span>
                    <span className="block font-display text-lg font-bold">{p.title}</span>
                    <span className="mt-1 block text-sm text-muted">{p.summary}</span>
                    <span className="mt-3 flex flex-wrap gap-1.5">{p.technologies.slice(0, 4).map((t) => <span key={t} className="chip">{t}</span>)}</span>
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}
