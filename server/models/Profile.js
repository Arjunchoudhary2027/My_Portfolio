import mongoose from 'mongoose';
import { url, asset, strArray } from './_shared.js';

const record = { _id: false, title: String, description: String, url, label: String, value: String };

const profileSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true, default: 'ARJUN CHOUDHARY', maxlength: 80 },
    title: { type: String, trim: true, default: 'MERN Stack Developer', maxlength: 80 },
    tagline: { type: String, trim: true, maxlength: 160, default: '' },
    intro: { type: String, trim: true, maxlength: 600, default: '' },
    about: { type: String, trim: true, maxlength: 4000, default: '' },
    careerObjective: { type: String, trim: true, maxlength: 1500, default: '' },
    journey: { type: String, trim: true, maxlength: 3000, default: '' },
    passion: { type: String, trim: true, maxlength: 1500, default: '' },
    problemSolving: { type: String, trim: true, maxlength: 1500, default: '' },
    strengths: strArray,
    careerInterests: strArray,
    typingTitles: {
      type: [{ type: String, trim: true, maxlength: 60 }],
      default: ['MERN Stack Developer', 'Full Stack Developer', 'React.js Developer', 'Backend Developer'],
    },
    location: { type: String, trim: true, default: '' },
    email: { type: String, trim: true, lowercase: true, default: '' },
    phone: { type: String, trim: true, default: '' },
    college: { type: String, trim: true, default: '' },
    school: { type: String, trim: true, default: '' },
    degree: { type: String, trim: true, default: '' },
    schoolYear: { type: String, trim: true, default: '' },
    graduationYear: { type: String, trim: true, default: '' },
    github: url,
    linkedin: url,
    leetcode: url,
    availability: { type: String, enum: ['available', 'open', 'busy'], default: 'open' },
    availabilityText: { type: String, trim: true, maxlength: 80, default: '' },
    yearsExperience: { type: Number, min: 0, max: 60, default: 0 },
    profileImage: asset,
    resume: asset,
    // Manually configured coding data (only what the owner enters is shown)
    codingStats: [record],
    achievements: [record],
    openSource: [record],
  },
  { timestamps: true }
);

export default mongoose.model('Profile', profileSchema);
