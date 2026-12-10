export const formatMonthYear = (d) =>
  d ? new Date(d).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : '';

export const formatDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' }) : '';

export const initials = (name = '') =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]).join('').toUpperCase();

export const titleCase = (s = '') => s.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());

export const FALLBACK_PORTRAIT = '/arjun.webp';

export const AVAILABILITY = {
  available: { label: 'Available for opportunities', dot: 'bg-emerald-400' },
  open: { label: 'Open to work', dot: 'bg-cyan' },
  busy: { label: 'Currently unavailable', dot: 'bg-amber-400' },
};
