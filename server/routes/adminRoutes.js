import { Router } from 'express';
import {
  Project, Skill, Experience, Education, Certification, Blog, Testimonial, Service, SocialLink,
} from '../models/index.js';
import { makeCrud } from '../controllers/crudFactory.js';
import * as content from '../controllers/contentController.js';
import * as msg from '../controllers/messageController.js';
import { upload } from '../controllers/uploadController.js';
import { overview, dashboard } from '../controllers/analyticsController.js';
import { protect, authorize } from '../middleware/auth.js';
import { uploadSingle, verifyUpload } from '../middleware/upload.js';
import { validate } from '../middleware/validate.js';
import { newsletterRules } from '../validators/index.js';

const r = Router();
r.use(protect, authorize('admin', 'editor'));

// Collections managed through the generic CRUD controller
const collections = {
  projects: { Model: Project, searchFields: ['title', 'summary'], filterFields: ['category', 'published'], assetFields: ['thumbnail', 'screenshots'], sort: { featured: -1, order: 1, createdAt: -1 }, label: 'Project' },
  skills: { Model: Skill, searchFields: ['name'], filterFields: ['category'], sort: { category: 1, order: 1, createdAt: 1 }, label: 'Skill' },
  experience: { Model: Experience, searchFields: ['company', 'role'], sort: { startDate: -1 }, label: 'Experience' },
  education: { Model: Education, searchFields: ['institution', 'degree'], label: 'Education' },
  certifications: { Model: Certification, searchFields: ['title', 'issuer'], assetFields: ['image'], label: 'Certification' },
  blog: { Model: Blog, searchFields: ['title', 'category'], filterFields: ['published', 'category'], assetFields: ['featuredImage'], sort: { createdAt: -1 }, label: 'Article' },
  testimonials: { Model: Testimonial, searchFields: ['name', 'company'], assetFields: ['avatar'], label: 'Testimonial' },
  services: { Model: Service, searchFields: ['title'], label: 'Service' },
  'social-links': { Model: SocialLink, searchFields: ['platform'], label: 'Social link' },
};

for (const [path, cfg] of Object.entries(collections)) {
  const c = makeCrud(cfg);
  r.route(`/${path}`).get(c.list).post(c.create);
  r.route(`/${path}/:id`).get(c.get).put(c.update).delete(c.remove);
}

// Singletons
r.route('/profile').get(content.profile.get).put(content.profile.update);
r.route('/settings').get(content.settings.get).put(authorize('admin'), content.settings.update);

// Messages (contact form submissions)
r.get('/contacts', msg.listContacts);
r.patch('/contacts/:id', msg.updateContact);
r.delete('/contacts/:id', msg.deleteContact);

// Subscribers + newsletter (admin role only)
r.get('/subscribers', authorize('admin'), msg.listSubscribers);
r.get('/subscribers/export', authorize('admin'), msg.exportSubscribers);
r.post('/subscribers/newsletter', authorize('admin'), newsletterRules, validate, msg.sendNewsletterToAll);
r.delete('/subscribers/:id', authorize('admin'), msg.deleteSubscriber);

// Uploads, analytics, dashboard
r.post('/upload', uploadSingle, verifyUpload, upload);
r.get('/analytics', overview);
r.get('/dashboard', dashboard);

export default r;
