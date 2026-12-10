import { Github, Linkedin, Code2, Twitter, Instagram, Youtube, Globe, BookOpen, Link as LinkIcon } from 'lucide-react';

const MAP = { GitHub: Github, LinkedIn: Linkedin, LeetCode: Code2, 'X / Twitter': Twitter, Instagram, YouTube: Youtube, 'Dev.to': BookOpen, Medium: BookOpen, Portfolio: Globe, Other: LinkIcon };

/** Builds one de-duplicated list from the profile fields and any extra social links. */
export function buildSocials(profile, social = []) {
  const list = [];
  const seen = new Set();
  const add = (platform, url, label) => {
    if (!url || seen.has(url)) return;
    seen.add(url);
    list.push({ platform, url, label: label || platform });
  };
  add('GitHub', profile?.github);
  add('LinkedIn', profile?.linkedin);
  add('LeetCode', profile?.leetcode);
  social.forEach((s) => add(s.platform, s.url, s.label));
  return list;
}

export default function SocialIcons({ items, className = '' }) {
  if (!items.length) return null;
  return (
    <ul className={`flex flex-wrap items-center gap-2 ${className}`}>
      {items.map(({ platform, url, label }) => {
        const C = MAP[platform] || LinkIcon;
        return (
          <li key={url}>
            <a href={url} target="_blank" rel="noopener noreferrer" aria-label={label} title={label}
              className="grid h-11 w-11 place-items-center rounded-xl border border-line text-muted transition hover:border-violet/60 hover:bg-raised hover:text-fg">
              <C className="h-[18px] w-[18px]" />
            </a>
          </li>
        );
      })}
    </ul>
  );
}
