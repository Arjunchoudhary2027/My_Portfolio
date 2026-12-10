import { usePortfolio } from '../../context/PortfolioContext';
import { PROCESS_STEPS } from '../../data/process';
import SectionHeading from '../ui/SectionHeading';
import Reveal from '../ui/Reveal';

export default function Process() {
  const { data } = usePortfolio();
  if (data.settings?.showProcess === false) return null;
  return (
    <section id="process" className="section bg-surface/30" aria-labelledby="process-title">
      <div className="container-x">
        <SectionHeading id="process-title" title="How I work" subtitle="The same eight steps on every project, from first conversation to launch." />
        <ol className="relative grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PROCESS_STEPS.map((s, i) => (
            <Reveal as="li" key={s.title} delay={(i % 4) * 0.05} className="card relative p-5">
              <span className="font-mono text-sm text-cyan">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="mt-2 text-lg font-bold">{s.title}</h3>
              <p className="mt-2 text-sm text-muted">{s.text}</p>
              {i < PROCESS_STEPS.length - 1 && <span aria-hidden="true" className="absolute -right-3 top-1/2 hidden h-px w-6 bg-line lg:block [&:nth-child(4n)]:hidden" />}
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
