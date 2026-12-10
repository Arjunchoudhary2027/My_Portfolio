import mongoose from 'mongoose';
import { url, asset, strArray } from './_shared.js';
import { slugify } from '../utils/helpers.js';

export const PROJECT_CATEGORIES = ['MERN Stack', 'Frontend', 'Backend', 'Full Stack'];

const projectSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Title is required'], trim: true, maxlength: 120 },
    slug: { type: String, unique: true, index: true, trim: true },
    summary: { type: String, required: [true, 'Summary is required'], trim: true, maxlength: 400 },
    description: { type: String, trim: true, maxlength: 6000, default: '' },
    category: { type: String, enum: PROJECT_CATEGORIES, default: 'MERN Stack' },
    technologies: strArray,
    features: strArray,
    githubUrl: url,
    liveUrl: url,
    thumbnail: asset,
    screenshots: [asset],
    completedAt: Date,
    featured: { type: Boolean, default: false },
    published: { type: Boolean, default: true },
    problem: { type: String, trim: true, maxlength: 3000, default: '' },
    solution: { type: String, trim: true, maxlength: 3000, default: '' },
    architecture: { type: String, trim: true, maxlength: 3000, default: '' },
    challenges: { type: String, trim: true, maxlength: 3000, default: '' },
    futureImprovements: { type: String, trim: true, maxlength: 3000, default: '' },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

projectSchema.index({ title: 'text', summary: 'text', technologies: 'text' });
projectSchema.index({ published: 1, featured: -1, order: 1 });

projectSchema.pre('validate', async function makeSlug(next) {
  if (!this.isModified('title') && this.slug) return next();
  if (this.slug && !this.isModified('title')) return next();
  const base = slugify(this.title) || 'project';
  let slug = base;
  let n = 1;
  // eslint-disable-next-line no-await-in-loop
  while (await this.constructor.exists({ slug, _id: { $ne: this._id } })) slug = `${base}-${n++}`;
  this.slug = slug;
  next();
});

export default mongoose.model('Project', projectSchema);
