import mongoose from 'mongoose';
import { strArray } from './_shared.js';

const educationSchema = new mongoose.Schema(
  {
    institution: { type: String, trim: true, default: '', maxlength: 160 },
    school: { type: String, trim: true, default: '', maxlength: 160 },
    degree: { type: String, required: [true, 'Degree / course is required'], trim: true, maxlength: 160 },
    department: { type: String, trim: true, default: '' },
    academicYear: { type: String, trim: true, default: '' },
    schoolYear: { type: String, trim: true, default: '' },
    graduationYear: { type: String, trim: true, default: '' },
    coursework: strArray,
    description: { type: String, trim: true, maxlength: 1000, default: '' },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model('Education', educationSchema);
