import { Profile, SiteSettings, Project, Skill, Experience, Education, Certification, Service, Testimonial, SocialLink, Blog } from '../models/index.js';
import { makeSingleton } from './crudFactory.js';
import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';
import { ok } from '../utils/apiResponse.js';
import { escapeRegex } from '../utils/helpers.js';
import { getGithubData, usernameFromUrl } from '../services/githubService.js';

export const profile = makeSingleton({ Model: Profile, assetFields: ['profileImage', 'resume'], label: 'Profile' });
export const settings = makeSingleton({ Model: SiteSettings, assetFields: ['ogImage', 'favicon'], label: 'Settings' });

// One request that powers the whole home page
export const portfolio = asyncHandler(async (req, res) => {
  const [prof, set, projects, skills, experience, education, certifications, services, testimonials, social, blogCount, latestPosts] =
    await Promise.all([
      profile.getDoc(),
      settings.getDoc(),
      Project.find({ published: true }).sort({ featured: -1, order: 1, completedAt: -1 }).lean(),
      Skill.find().sort({ order: 1, createdAt: 1 }).lean(),
      Experience.find().sort({ startDate: -1 }).lean(),
      Education.find().sort({ order: 1, createdAt: -1 }).lean(),
      Certification.find().sort({ order: 1, issueDate: -1 }).lean(),
      Service.find({ published: true }).sort({ order: 1, createdAt: 1 }).lean(),
      Testimonial.find({ published: true }).sort({ order: 1, createdAt: -1 }).lean(),
      SocialLink.find().sort({ order: 1 }).lean(),
      Blog.countDocuments({ published: true }),
      Blog.find({ published: true }).sort({ publishedAt: -1 }).limit(3).select('-content').lean(),
    ]);

  res.set('Cache-Control', 'public, max-age=60');
  ok(res, {
    profile: prof,
    settings: set,
    projects,
    skills,
    experience,
    education,
    certifications,
    services,
    testimonials,
    social,
    latestPosts,
    stats: {
      projects: projects.length,
      technologies: skills.length,
      certifications: certifications.length,
      posts: blogCount,
      yearsExperience: prof.yearsExperience || 0,
    },
  });
});

export const github = asyncHandler(async (req, res) => {
  const prof = await profile.getDoc();
  const username = usernameFromUrl(prof.github);
  if (!username) throw new ApiError(404, 'No GitHub profile is configured');
  try {
    ok(res, await getGithubData(username));
  } catch (err) {
    throw new ApiError(502, 'GitHub data is temporarily unavailable');
  }
});

export const globalSearch = asyncHandler(async (req, res) => {
  const q = String(req.query.q || '').trim().slice(0, 60);
  if (q.length < 2) return ok(res, []);
  const rx = new RegExp(escapeRegex(q), 'i');
  const [projects, posts, skills] = await Promise.all([
    Project.find({ published: true, $or: [{ title: rx }, { summary: rx }, { technologies: rx }] }).limit(6).select('title slug summary').lean(),
    Blog.find({ published: true, $or: [{ title: rx }, { excerpt: rx }, { tags: rx }] }).limit(6).select('title slug excerpt').lean(),
    Skill.find({ name: rx }).limit(6).select('name category').lean(),
  ]);
  ok(res, [
    ...projects.map((p) => ({ type: 'Project', title: p.title, description: p.summary, to: `/projects/${p.slug}` })),
    ...posts.map((p) => ({ type: 'Article', title: p.title, description: p.excerpt, to: `/blog/${p.slug}` })),
    ...skills.map((s) => ({ type: 'Skill', title: s.name, description: s.category, to: '/#skills' })),
  ]);
});

export const robots = (req, res) => {
  const base = (process.env.CLIENT_URL || '').split(',')[0].trim().replace(/\/$/, '');
  res.type('text/plain').send(`User-agent: *\nAllow: /\nDisallow: /admin\n${base ? `Sitemap: ${base}/sitemap.xml\n` : ''}`);
};

export const sitemap = asyncHandler(async (req, res) => {
  const base = (process.env.CLIENT_URL || '').split(',')[0].trim().replace(/\/$/, '') || `${req.protocol}://${req.get('host')}`;
  const [projects, posts] = await Promise.all([
    Project.find({ published: true }).select('slug updatedAt').lean(),
    Blog.find({ published: true }).select('slug updatedAt').lean(),
  ]);
  const urls = [
    { loc: '/', lastmod: new Date() },
    { loc: '/projects' },
    { loc: '/blog' },
    ...projects.map((p) => ({ loc: `/projects/${p.slug}`, lastmod: p.updatedAt })),
    ...posts.map((p) => ({ loc: `/blog/${p.slug}`, lastmod: p.updatedAt })),
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map((u) => `  <url><loc>${base}${u.loc}</loc>${u.lastmod ? `<lastmod>${new Date(u.lastmod).toISOString()}</lastmod>` : ''}</url>`)
    .join('\n')}\n</urlset>`;
  res.type('application/xml').send(xml);
});
