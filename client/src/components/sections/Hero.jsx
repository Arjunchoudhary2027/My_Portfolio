import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowDown, Download, FileText, FolderGit2, Mail } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { useTyping } from '../../hooks';
import { AVAILABILITY, FALLBACK_PORTRAIT } from '../../utils/format';
import SocialIcons, { buildSocials } from '../ui/SocialIcons';

const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

function CodeCard({ profile }) {
  const reduced = useReducedMotion();
  const code = `const developer = {
  name: "${profile.fullName}",
  role: "${profile.title}",
  stack: ["MongoDB", "Express", "React", "Node.js"],
  openToWork: ${profile.availability !== 'busy'},
};`;
  const [n, setN] = useState(reduced ? code.length : 0);

  useEffect(() => {
    if (reduced) { setN(code.length); return undefined; }
    setN(0);
    const t = setTimeout(() => {
      const id = setInterval(() => setN((v) => { if (v >= code.length) { clearInterval(id); return v; } return v + 2; }), 28);
    }, 900);
    return () => clearTimeout(t);
  }, [code, reduced]);

  return (
    <div className="glass w-[min(21rem,86vw)] overflow-hidden shadow-2xl" aria-hidden="true">
      <div className="flex items-center gap-1.5 border-b border-line/70 px-4 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-red-400/80" /><span className="h-2.5 w-2.5 rounded-full bg-amber-300/80" /><span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
        <span className="ml-2 font-mono text-[11px] text-muted">developer.js</span>
      </div>
      <pre className="min-h-[9.5rem] whitespace-pre-wrap px-4 py-3 font-mono text-[12px] leading-relaxed text-fg/90">
        {code.slice(0, n)}<span className="ml-0.5 inline-block h-3.5 w-1.5 translate-y-0.5 animate-pulse bg-cyan" />
      </pre>
    </div>
  );
}

export default function Hero() {
  const { data } = usePortfolio();
  const p = data.profile;
  const typed = useTyping(p.typingTitles);
  const socials = buildSocials(p, data.social);
  const avail = AVAILABILITY[p.availability] || AVAILABILITY.open;
  const [first, ...rest] = p.fullName.split(' ');
  const portrait = p.profileImage?.url || FALLBACK_PORTRAIT;

  return (
    <section id="home" className="relative flex min-h-screen items-center overflow-hidden pt-24" aria-labelledby="hero-title">
      <div aria-hidden="true" className="pointer-events-none absolute -left-40 top-10 h-[28rem] w-[28rem] rounded-full bg-violet/15 blur-[120px]" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-32 bottom-0 h-[26rem] w-[26rem] rounded-full bg-cyan/10 blur-[120px]" />

      <div className="container-x relative grid items-center gap-14 pb-24 lg:grid-cols-[1.25fr_1fr]">
        <div>
          <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/70 px-3.5 py-1.5 text-sm backdrop-blur">
            <span className="relative flex h-2 w-2"><span className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-60 ${avail.dot}`} /><span className={`relative inline-flex h-2 w-2 rounded-full ${avail.dot}`} /></span>
            {p.availabilityText || avail.label}
          </motion.p>

          <motion.h1 id="hero-title" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.65, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="mt-6 text-[clamp(2.9rem,9vw,6.4rem)] font-extrabold uppercase leading-[0.95] tracking-tight">
            <span className="text-gradient">{first}</span>
            {rest.length > 0 && <><br />{rest.join(' ')}</>}
          </motion.h1>

          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="mt-5 flex min-h-[2.2rem] items-center font-display text-xl font-medium text-fg/90 sm:text-2xl" aria-live="off">
            <span>{typed}</span><span aria-hidden="true" className="ml-1 inline-block h-6 w-0.5 animate-pulse bg-violet" />
          </motion.p>

          {(p.tagline || p.intro) && (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="mt-5 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
              {p.intro || p.tagline}
            </motion.p>
          )}

          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="mt-8 flex flex-wrap gap-3">
            <button className="btn-primary" onClick={() => scrollTo('projects')}><FolderGit2 className="h-4 w-4" /> View my projects</button>
            {p.resume?.url && (
              <a className="btn-outline" href={p.resume.url} target="_blank" rel="noopener noreferrer" download><Download className="h-4 w-4" /> Download resume</a>
            )}
            <button className="btn-outline" onClick={() => scrollTo('contact')}><Mail className="h-4 w-4" /> Contact me</button>
          </motion.div>

          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }} className="mt-8"><SocialIcons items={socials} /></motion.div>
        </div>

        <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8, delay: 0.2 }} className="relative mx-auto w-full max-w-[22rem] lg:max-w-none">
          <div className="relative mx-auto aspect-[3/4] w-full max-w-sm overflow-hidden rounded-t-[999px] rounded-b-3xl border border-line bg-surface shadow-2xl">
            <img src={portrait} alt={`Portrait of ${p.fullName}`} className="h-full w-full object-cover object-top" fetchpriority="high" />
            <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-bg/50 via-transparent to-transparent" />
          </div>
          <div className="absolute -bottom-6 -left-2 sm:-left-10"><CodeCard profile={p} /></div>
          {p.resume?.url && (
            <a href={p.resume.url} target="_blank" rel="noopener noreferrer" className="glass absolute -right-1 top-8 flex items-center gap-2 px-3.5 py-2 text-xs font-medium transition hover:border-violet/60 sm:-right-6">
              <FileText className="h-4 w-4 text-cyan" /> Resume
            </a>
          )}
        </motion.div>
      </div>

      <button onClick={() => scrollTo('about')} aria-label="Scroll to About section" className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-muted transition hover:text-fg md:flex">
        <span className="relative h-9 w-5 rounded-full border border-line"><span className="absolute left-1/2 top-2 h-1.5 w-1 -translate-x-1/2 animate-wheel rounded-full bg-cyan" /></span>
        <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </section>
  );
}
