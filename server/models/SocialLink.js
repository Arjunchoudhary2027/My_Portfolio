import mongoose from 'mongoose';
import { url } from './_shared.js';

export const PLATFORMS = ['GitHub', 'LinkedIn', 'LeetCode', 'X / Twitter', 'Instagram', 'YouTube', 'Dev.to', 'Medium', 'Portfolio', 'Other'];

const socialLinkSchema = new mongoose.Schema(
  {
    platform: { type: String, enum: PLATFORMS, required: true },
    label: { type: String, trim: true, maxlength: 40, default: '' },
    url: { ...url, required: [true, 'URL is required'] },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model('SocialLink', socialLinkSchema);
