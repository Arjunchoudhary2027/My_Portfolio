import mongoose from 'mongoose';
import { url, asset } from './_shared.js';

const certificationSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Title is required'], trim: true, maxlength: 160 },
    issuer: { type: String, required: [true, 'Issuer is required'], trim: true, maxlength: 120 },
    type: { type: String, enum: ['Certification', 'Online Course', 'Technical Training'], default: 'Certification' },
    issueDate: Date,
    credentialId: { type: String, trim: true, default: '' },
    credentialUrl: url,
    image: asset,
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model('Certification', certificationSchema);
