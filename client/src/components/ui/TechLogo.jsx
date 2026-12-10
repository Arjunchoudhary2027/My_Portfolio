import { useState } from 'react';
import { Code2 } from 'lucide-react';

const DEVICON = 'https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons';
// Logos drawn in black need inverting on the dark theme
const INVERT_ON_DARK = new Set(['express', 'github', 'nextjs']);

export default function TechLogo({ name, className = 'h-7 w-7' }) {
  const [failed, setFailed] = useState(false);
  if (!name || failed) return <Code2 className={`${className} text-violet`} aria-hidden="true" />;
  return (
    <img
      src={`${DEVICON}/${name}/${name}-original.svg`}
      alt=""
      loading="lazy"
      onError={() => setFailed(true)}
      className={`${className} ${INVERT_ON_DARK.has(name) ? 'dark:invert' : ''}`}
    />
  );
}
