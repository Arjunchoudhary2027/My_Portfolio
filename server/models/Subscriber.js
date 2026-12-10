import mongoose from 'mongoose';
import crypto from 'crypto';

const subscriberSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Enter a valid email address'],
    },
    active: { type: Boolean, default: true },
    token: { type: String, default: () => crypto.randomBytes(16).toString('hex'), select: false },
  },
  { timestamps: true }
);

export default mongoose.model('Subscriber', subscriberSchema);
