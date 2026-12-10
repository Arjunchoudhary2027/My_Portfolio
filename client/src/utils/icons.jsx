import {
  Atom, Code2, Database, Gauge, Layers, Palette, Server, Smartphone, Webhook, Wrench, Globe, Rocket,
  ShieldCheck, Cpu, Cloud, GitBranch, Bug, Settings, Search, Zap,
} from 'lucide-react';

export const ICONS = { Atom, Code2, Database, Gauge, Layers, Palette, Server, Smartphone, Webhook, Wrench, Globe, Rocket, ShieldCheck, Cpu, Cloud, GitBranch, Bug, Settings, Search, Zap };
export const ICON_NAMES = Object.keys(ICONS);
export const Icon = ({ name, ...props }) => {
  const C = ICONS[name] || Code2;
  return <C {...props} />;
};
