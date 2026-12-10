import mongoose from 'mongoose';
import { strArray } from './_shared.js';

const experienceSchema = new mongoose.Schema(
  {
    company: { type: String, required: [true, 'Company is required'], trim: true, maxlength: 120 },
    role: { type: String, required: [true, 'Job title is required'], trim: true, maxlength: 120 },
    type: { type: String, enum: ['Work', 'Internship', 'Freelance', 'Personal Project'], default: 'Work' },
    location: { type: String, trim: true, default: '' },
    startDate: { type: Date, required: [true, 'Start date is required'] },
    endDate: Date,
    current: { type: Boolean, default: false },
    responsibilities: strArray,
    technologies: strArray,
    achievements: strArray,
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

experienceSchema.index({ startDate: -1 });

export default mongoose.model('Experience', experienceSchema);
