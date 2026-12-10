import { Project, Blog } from '../models/index.js';
import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';
import { ok } from '../utils/apiResponse.js';
import { escapeRegex } from '../utils/helpers.js';

export const listProjects = asyncHandler(async (req, res) => {
  const filter = { published: true };
  if (req.query.category) filter.category = String(req.query.category);
  if (req.query.featured === 'true') filter.featured = true;
  if (req.query.q) {
    const rx = new RegExp(escapeRegex(String(req.query.q).slice(0, 60)), 'i');
    filter.$or = [{ title: rx }, { summary: rx }, { technologies: rx }];
  }
  const items = await Project.find(filter).sort({ featured: -1, order: 1, completedAt: -1 }).lean();
  ok(res, items);
});

export const getProject = asyncHandler(async (req, res) => {
  const project = await Project.findOne({ slug: req.params.slug, published: true }).lean();
  if (!project) throw new ApiError(404, 'Project not found');
  const related = await Project.find({ published: true, _id: { $ne: project._id }, category: project.category })
    .limit(3).select('title slug summary thumbnail technologies').lean();
  ok(res, { ...project, related });
});

export const listPosts = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(24, Number(req.query.limit) || 9);
  const filter = { published: true };
  if (req.query.category) filter.category = String(req.query.category);
  if (req.query.tag) filter.tags = String(req.query.tag);
  if (req.query.q) {
    const rx = new RegExp(escapeRegex(String(req.query.q).slice(0, 60)), 'i');
    filter.$or = [{ title: rx }, { excerpt: rx }, { tags: rx }];
  }
  const [items, total, categories] = await Promise.all([
    Blog.find(filter).sort({ publishedAt: -1 }).skip((page - 1) * limit).limit(limit).select('-content').lean(),
    Blog.countDocuments(filter),
    Blog.distinct('category', { published: true }),
  ]);
  ok(res, items, undefined, { total, page, limit, pages: Math.ceil(total / limit), categories });
});

export const getPost = asyncHandler(async (req, res) => {
  const post = await Blog.findOneAndUpdate({ slug: req.params.slug, published: true }, { $inc: { views: 1 } }, { new: true }).lean();
  if (!post) throw new ApiError(404, 'Article not found');
  const related = await Blog.find({
    published: true,
    _id: { $ne: post._id },
    $or: [{ category: post.category }, { tags: { $in: post.tags || [] } }],
  }).sort({ publishedAt: -1 }).limit(3).select('title slug excerpt featuredImage publishedAt readingTime').lean();
  ok(res, { ...post, related });
});
