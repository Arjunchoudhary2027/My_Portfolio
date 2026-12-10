import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import SectionHeading from '../ui/SectionHeading';
import ProjectCard from '../ui/ProjectCard';
import EmptyState from '../ui/EmptyState';

export const PROJECT_FILTERS = ['All Projects', 'MERN Stack', 'Frontend', 'Backend', 'Full Stack'];

export function FilterTabs({ value, onChange }) {
  return (
    <div role="tablist" aria-label="Project categories" className="mb-8 flex flex-wrap gap-2">
      {PROJECT_FILTERS.map((f) => (
        <button key={f} role="tab" aria-selected={value === f} onClick={() => onChange(f)}
          className={`rounded-full border px-4 py-2 text-sm transition ${value === f ? 'border-transparent bg-gradient-brand font-medium text-[#0c0d12]' : 'border-line text-muted hover:text-fg'}`}>{f}</button>
      ))}
    </div>
  );
}

export default function Projects() {
  const { data } = usePortfolio();
  const [filter, setFilter] = useState('All Projects');
  const list = filter === 'All Projects' ? data.projects : data.projects.filter((p) => p.category === filter);
  const shown = list.slice(0, 6);

  return (
    <section id="projects" className="section" aria-labelledby="projects-title">
      <div className="container-x">
        <SectionHeading id="projects-title" title="Featured projects" subtitle="Things I have built, with the code and a live demo where they exist."
          action={data.projects.length > 6 && <Link to="/projects" className="btn-outline">All projects <ArrowRight className="h-4 w-4" /></Link>} />
        {data.projects.length === 0 ? (
          <EmptyState title="Projects will appear here">Add your first project from the admin dashboard.</EmptyState>
        ) : (
          <>
            <FilterTabs value={filter} onChange={setFilter} />
            <motion.div layout className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              <AnimatePresence mode="popLayout">
                {shown.map((p) => <ProjectCard key={p._id} project={p} />)}
              </AnimatePresence>
            </motion.div>
            {shown.length === 0 && <p className="py-10 text-center text-muted">No projects in this category yet.</p>}
          </>
        )}
      </div>
    </section>
  );
}
