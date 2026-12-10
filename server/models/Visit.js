import mongoose from 'mongoose';

const visitSchema = new mongoose.Schema(
  {
    path: { type: String, required: true, maxlength: 300 },
    referrer: { type: String, maxlength: 300, default: '' },
    device: { type: String, enum: ['desktop', 'mobile', 'tablet'], default: 'desktop' },
    visitor: { type: String, index: true }, // daily-rotating anonymous hash, no raw IP stored
    createdAt: { type: Date, default: Date.now, expires: 60 * 60 * 24 * 180 },
  },
  { versionKey: false }
);

visitSchema.index({ path: 1, createdAt: -1 });

export default mongoose.model('Visit', visitSchema);
