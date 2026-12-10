import mongoose from 'mongoose';
import { asset } from './_shared.js';

const testimonialSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Name is required'], trim: true, maxlength: 80 },
    role: { type: String, trim: true, default: '' },
    company: { type: String, trim: true, default: '' },
    message: { type: String, required: [true, 'Message is required'], trim: true, maxlength: 800 },
    avatar: asset,
    published: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model('Testimonial', testimonialSchema);
