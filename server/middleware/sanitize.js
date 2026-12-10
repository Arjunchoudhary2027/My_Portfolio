import { stripTags } from '../utils/helpers.js';

// For PUBLIC form input only: removes HTML tags from every string field.
export const stripPublicInput = (req, res, next) => {
  const walk = (v) => {
    if (typeof v === 'string') return stripTags(v);
    if (Array.isArray(v)) return v.map(walk);
    if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x)]));
    return v;
  };
  if (req.body && typeof req.body === 'object') req.body = walk(req.body);
  next();
};
