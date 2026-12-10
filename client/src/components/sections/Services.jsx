import { usePortfolio } from '../../context/PortfolioContext';
import { Icon } from '../../utils/icons';
import SectionHeading from '../ui/SectionHeading';
import Reveal from '../ui/Reveal';

export default function Services() {
  const { data } = usePortfolio();
  if (data.settings?.showServices === false || !data.services.length) return null;
  return (
    <section id="services" className="section" aria-labelledby="services-title">
      <div className="container-x">
        <SectionHeading id="services-title" title="Services" subtitle="Ways I can help on your next web project." />
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {data.services.map((s, i) => (
            <Reveal as="li" key={s._id} delay={Math.min(i, 3) * 0.05} className="card h-full p-5 transition hover:border-violet/50">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-raised text-violet"><Icon name={s.icon} className="h-5 w-5" aria-hidden="true" /></span>
              <h3 className="mt-4 text-lg font-bold">{s.title}</h3>
              <p className="mt-2 text-sm text-muted">{s.description}</p>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
