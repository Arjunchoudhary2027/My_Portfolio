import crypto from 'crypto';
import { Visit, Project, Skill, Blog, Contact, Subscriber, Certification } from '../models/index.js';
import asyncHandler from '../utils/asyncHandler.js';
import { ok } from '../utils/apiResponse.js';

const deviceOf = (ua = '') => (/ipad|tablet/i.test(ua) ? 'tablet' : /mobi|android|iphone/i.test(ua) ? 'mobile' : 'desktop');

export const track = asyncHandler(async (req, res) => {
  const day = new Date().toISOString().slice(0, 10);
  // Anonymous, daily-rotating visitor hash. The raw IP address is never stored.
  const visitor = crypto.createHash('sha256').update(`${req.ip}|${req.get('user-agent')}|${day}`).digest('hex').slice(0, 20);
  let referrer = '';
  try { referrer = req.body.referrer ? new URL(req.body.referrer).hostname : ''; } catch { /* ignore bad referrer */ }
  await Visit.create({ path: String(req.body.path).split('?')[0].slice(0, 300), referrer, device: deviceOf(req.get('user-agent')), visitor });
  res.status(204).end();
});

export const overview = asyncHandler(async (req, res) => {
  const days = Math.min(90, Math.max(7, Number(req.query.days) || 30));
  const since = new Date(Date.now() - days * 86400000);
  const [daily, topPages, devices, referrers, totals] = await Promise.all([
    Visit.aggregate([
      { $match: { createdAt: { $gte: since } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, views: { $sum: 1 }, visitors: { $addToSet: '$visitor' } } },
      { $project: { _id: 0, date: '$_id', views: 1, visitors: { $size: '$visitors' } } },
      { $sort: { date: 1 } },
    ]),
    Visit.aggregate([{ $match: { createdAt: { $gte: since } } }, { $group: { _id: '$path', views: { $sum: 1 } } }, { $sort: { views: -1 } }, { $limit: 8 }, { $project: { _id: 0, path: '$_id', views: 1 } }]),
    Visit.aggregate([{ $match: { createdAt: { $gte: since } } }, { $group: { _id: '$device', value: { $sum: 1 } } }, { $project: { _id: 0, name: '$_id', value: 1 } }]),
    Visit.aggregate([{ $match: { createdAt: { $gte: since }, referrer: { $ne: '' } } }, { $group: { _id: '$referrer', views: { $sum: 1 } } }, { $sort: { views: -1 } }, { $limit: 6 }, { $project: { _id: 0, source: '$_id', views: 1 } }]),
    Visit.aggregate([{ $match: { createdAt: { $gte: since } } }, { $group: { _id: null, views: { $sum: 1 }, visitors: { $addToSet: '$visitor' } } }]),
  ]);
  ok(res, { days, daily, topPages, devices, referrers, totalViews: totals[0]?.views || 0, uniqueVisitors: totals[0]?.visitors.length || 0 });
});

export const dashboard = asyncHandler(async (req, res) => {
  const week = new Date(Date.now() - 7 * 86400000);
  const [projects, skills, posts, publishedPosts, messages, unread, subscribers, certifications, views7d, recent] = await Promise.all([
    Project.countDocuments(), Skill.countDocuments(), Blog.countDocuments(), Blog.countDocuments({ published: true }),
    Contact.countDocuments(), Contact.countDocuments({ read: false }), Subscriber.countDocuments({ active: true }),
    Certification.countDocuments(), Visit.countDocuments({ createdAt: { $gte: week } }),
    Contact.find().sort({ createdAt: -1 }).limit(5).lean(),
  ]);
  ok(res, { counts: { projects, skills, posts, publishedPosts, messages, unread, subscribers, certifications, views7d }, recentMessages: recent });
});
