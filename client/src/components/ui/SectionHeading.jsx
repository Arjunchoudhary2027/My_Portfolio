import Reveal from './Reveal';

export default function SectionHeading({ title, subtitle, id, action }) {
  return (
    <Reveal className="mb-12 flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-2xl">
        <h2 id={id} className="text-3xl font-bold sm:text-4xl">{title}</h2>
        {subtitle && <p className="mt-3 text-muted">{subtitle}</p>}
      </div>
      {action}
    </Reveal>
  );
}
