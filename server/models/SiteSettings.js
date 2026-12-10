import mongoose from 'mongoose';
import { url, asset } from './_shared.js';

const siteSettingsSchema = new mongoose.Schema(
  {
    // SEO
    siteTitle: { type: String, trim: true, maxlength: 70, default: 'Arjun Choudhary | MERN Stack Developer' },
    siteDescription: { type: String, trim: true, maxlength: 200, default: 'Portfolio of Arjun Choudhary, a MERN stack developer.' },
    keywords: { type: String, trim: true, maxlength: 300, default: 'MERN stack developer, React developer, Node.js, MongoDB, portfolio' },
    ogImage: asset,
    favicon: asset,
    canonicalUrl: url,
    googleAnalyticsId: { type: String, trim: true, match: [/^(G|UA|GT)-[A-Z0-9-]+$/i, 'Use an ID like G-XXXXXXXXXX'], default: undefined },
    // Website
    defaultTheme: { type: String, enum: ['dark', 'light'], default: 'dark' },
    showBlog: { type: Boolean, default: true },
    showServices: { type: Boolean, default: true },
    showTestimonials: { type: Boolean, default: true },
    showProcess: { type: Boolean, default: true },
    showCodingProfiles: { type: Boolean, default: true },
    footerText: { type: String, trim: true, maxlength: 200, default: '' },
    maintenanceMode: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model('SiteSettings', siteSettingsSchema);
