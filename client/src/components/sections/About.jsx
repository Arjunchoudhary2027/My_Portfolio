import { GraduationCap, MapPin } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { useCountUp } from '../../hooks';
import { FALLBACK_PORTRAIT } from '../../utils/format';
import Reveal from '../ui/Reveal';
import SectionHeading from '../ui/SectionHeading';

function Counter({ value, label, suffix = '' }) {
  const [ref, n] = useCountUp(value);
  return (
    <div className="card p-5">
      <p ref={ref} className="font-display text-4xl font-bold text-gradient">{n}{suffix}</p>
      <p className="mt-1 text-sm text-muted">{label}</p>
    </div>
  );
}

const Block = ({ title, children }) => (children ? (
  <div><h3 className="text-lg font-bold">{title}</h3><p className="mt-1.5 whitespace-pre-line leading-relaxed text-muted">{children}</p></div>
) : null);

export default function About() {
  const { data } = usePortfolio();
  const { profile: p, stats } = data;
  const counters = [
    { value: stats.projects, label: 'Projects built' },
    { value: stats.technologies, label: 'Technologies' },
    stats.yearsExperience > 0 && { value: stats.yearsExperience, label: 'Years of experience' },
    stats.certifications > 0 && { value: stats.certifications, label: 'Certifications' },
  ].filter(Boolean);
  const hasEdu = p.college || p.school || p.degree;

  return (
    <section id="about" className="section" aria-labelledby="about-title">
      <div className="container-x">
        <SectionHeading id="about-title" title="About me" subtitle={p.tagline || undefined} />
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <Reveal>
            <div className="relative mx-auto max-w-xs lg:max-w-none">
              <div className="aspect-square overflow-hidden rounded-3xl border border-line bg-surface">
                <img src={p.profileImage?.url || FALLBACK_PORTRAIT} alt="" loading="lazy" className="h-full w-full object-cover object-[50%_18%]" />
              </div>
              <div className="absolute -bottom-4 -right-3 rounded-2xl border border-line bg-surface px-4 py-3 text-sm shadow-xl">
                {p.location && <p className="flex items-center gap-1.5"><MapPin className="h-4 w-4 text-cyan" aria-hidden="true" />{p.location}</p>}
                {hasEdu && <p className="mt-1 flex items-center gap-1.5 text-muted"><GraduationCap className="h-4 w-4 text-violet" aria-hidden="true" />{p.degree || p.college || p.school}</p>}
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.08} className="space-y-6">
            {p.about && <p className="whitespace-pre-line text-lg leading-relaxed text-fg/90">{p.about}</p>}
            <Block title="Career objective">{p.careerObjective}</Block>
            <Block title="Development journey">{p.journey}</Block>
            <Block title="Passion for coding">{p.passion}</Block>
            <Block title="Problem-solving approach">{p.problemSolving}</Block>
            {p.strengths?.length > 0 && (
              <div><h3 className="text-lg font-bold">Strengths</h3><ul className="mt-2 flex flex-wrap gap-2">{p.strengths.map((s) => <li key={s} className="chip !text-fg">{s}</li>)}</ul></div>
            )}
            {p.careerInterests?.length > 0 && (
              <div><h3 className="text-lg font-bold">Career interests</h3><ul className="mt-2 flex flex-wrap gap-2">{p.careerInterests.map((s) => <li key={s} className="chip">{s}</li>)}</ul></div>
            )}
            {hasEdu && (
              <div><h3 className="text-lg font-bold">Education</h3>
                <p className="mt-1.5 text-muted">{[p.degree, p.college, p.school && `School: ${p.school}`, p.schoolYear && `School year ${p.schoolYear}`, p.graduationYear && `Class of ${p.graduationYear}`].filter(Boolean).join(', ')}</p></div>
            )}
          </Reveal>
        </div>
        <Reveal className="mt-14 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {counters.map((c) => <Counter key={c.label} {...c} />)}
        </Reveal>
      </div>
    </section>
  );
}
