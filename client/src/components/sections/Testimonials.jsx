import { Quote } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import SectionHeading from '../ui/SectionHeading';
import Reveal from '../ui/Reveal';
import { initials } from '../../utils/format';

export default function Testimonials() {
  const { data } = usePortfolio();
  if (data.settings?.showTestimonials === false || !data.testimonials.length) return null;
  return (
    <section id="testimonials" className="section" aria-labelledby="t-title">
      <div className="container-x">
        <SectionHeading id="t-title" title="What people say" />
        <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {data.testimonials.map((t) => (
            <Reveal as="li" key={t._id} className="card h-full p-6"><figure className="flex h-full flex-col">
              <Quote className="h-6 w-6 text-violet" aria-hidden="true" />
              <blockquote className="mt-3 flex-1 leading-relaxed text-fg/90">{t.message}</blockquote>
              <figcaption className="mt-5 flex items-center gap-3">
                {t.avatar?.url ? <img src={t.avatar.url} alt="" loading="lazy" className="h-10 w-10 rounded-full object-cover" /> : <span className="grid h-10 w-10 place-items-center rounded-full bg-raised text-sm font-bold">{initials(t.name)}</span>}
                <div><p className="text-sm font-medium">{t.name}</p><p className="text-xs text-muted">{[t.role, t.company].filter(Boolean).join(', ')}</p></div>
              </figcaption>
            </figure></Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
