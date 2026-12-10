import mongoose from 'mongoose';

export const SKILL_CATEGORIES = ['Frontend', 'Backend', 'Database', 'Development Tools', 'Additional Skills'];

const skillSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Name is required'], trim: true, maxlength: 60 },
    category: { type: String, enum: SKILL_CATEGORIES, required: true },
    level: { type: Number, min: 0, max: 100, default: 50 },
    logo: { type: String, trim: true, maxlength: 60, default: '' }, // devicon name, e.g. "react"
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

skillSchema.index({ category: 1, order: 1 });
skillSchema.index({ name: 1, category: 1 }, { unique: true });

export default mongoose.model('Skill', skillSchema);
