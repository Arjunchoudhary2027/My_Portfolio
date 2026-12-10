import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { usePortfolio } from '../../context/PortfolioContext';
import SectionHeading from '../ui/SectionHeading';
import EmptyState from '../ui/EmptyState';
import TechLogo from '../ui/TechLogo';

const levelLabel = (n) => (n >= 80 ? 'Strong' : n >= 60 ? 'Confident' : n >= 40 ? 'Working knowledge' : 'Learning');

function SkillCard({ skill }) {
  return (
    <li className="card group p-4 transition hover:-translate-y-0.5 hover:border-violet/50">
      <div className="flex items-center gap-3">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-raised"><TechLogo name={skill.logo} /></span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-medium">{skill.name}</p>
          <p className="text-xs text-muted">{levelLabel(skill.level)}</p>
        </div>
        <span className="font-mono text-xs text-muted">{skill.level}%</span>
      </div>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-raised" role="progressbar" aria-valuenow={skill.level} aria-valuemin={0} aria-valuemax={100} aria-label={`${skill.name} proficiency`}>
        <motion.div className="h-full rounded-full bg-gradient-brand" initial={{ width: 0 }} whileInView={{ width: `${skill.level}%` }} viewport={{ once: true }} transition={{ duration: 0.9, ease: 'easeOut' }} />
      </div>
    </li>
  );
}

export default function Skills() {
  const { data } = usePortfolio();
  const categories = useMemo(() => ['All', ...new Set(data.skills.map((s) => s.category))], [data.skills]);
  const [tab, setTab] = useState('All');
  const shown = tab === 'All' ? data.skills : data.skills.filter((s) => s.category === tab);

  return (
    <section id="skills" className="section bg-surface/30" aria-labelledby="skills-title">
      <div className="container-x">
        <SectionHeading id="skills-title" title="Skills and technologies" subtitle="What I work with, rated on how comfortable I am using each one today." />
        {data.skills.length === 0 ? (
          <EmptyState title="Skills are coming soon">Add skills from the admin dashboard and they will appear here.</EmptyState>
        ) : (
          <>
            <div role="tablist" aria-label="Skill categories" className="mb-8 flex flex-wrap gap-2">
              {categories.map((c) => (
                <button key={c} role="tab" aria-selected={tab === c} onClick={() => setTab(c)}
                  className={`rounded-full border px-4 py-2 text-sm transition ${tab === c ? 'border-transparent bg-gradient-brand font-medium text-[#0c0d12]' : 'border-line text-muted hover:text-fg'}`}>{c}</button>
              ))}
            </div>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{shown.map((s) => <SkillCard key={s._id} skill={s} />)}</ul>
          </>
        )}
      </div>
    </section>
  );
}
