import mongoose from 'mongoose';
import { url, asset, strArray } from './_shared.js';
import { slugify, readingTime } from '../utils/helpers.js';

const blogSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Title is required'], trim: true, maxlength: 160 },
    slug: { type: String, unique: true, index: true, trim: true },
    excerpt: { type: String, trim: true, maxlength: 300, default: '' },
    content: { type: String, required: [true, 'Content is required'], maxlength: 60000 }, // Markdown
    category: { type: String, trim: true, default: 'General', maxlength: 40 },
    tags: strArray,
    featuredImage: asset,
    externalUrl: url,
    published: { type: Boolean, default: false },
    publishedAt: Date,
    readingTime: { type: Number, default: 1 },
    views: { type: Number, default: 0 },
  },
  { timestamps: true }
);

blogSchema.index({ title: 'text', excerpt: 'text', content: 'text', tags: 'text' });
blogSchema.index({ published: 1, publishedAt: -1 });

blogSchema.pre('validate', async function prep(next) {
  if (this.isModified('content')) this.readingTime = readingTime(this.content);
  if (this.isModified('published') && this.published && !this.publishedAt) this.publishedAt = new Date();
  if (!this.slug || this.isModified('title')) {
    if (!this.slug) {
      const base = slugify(this.title) || 'post';
      let slug = base;
      let n = 1;
      // eslint-disable-next-line no-await-in-loop
      while (await this.constructor.exists({ slug, _id: { $ne: this._id } })) slug = `${base}-${n++}`;
      this.slug = slug;
    }
  }
  next();
});

export default mongoose.model('Blog', blogSchema);
