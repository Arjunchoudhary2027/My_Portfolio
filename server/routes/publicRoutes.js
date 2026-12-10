import { Router } from 'express';
import * as content from '../controllers/contentController.js';
import * as pub from '../controllers/publicContentController.js';
import * as msg from '../controllers/messageController.js';
import { track } from '../controllers/analyticsController.js';
import { validate } from '../middleware/validate.js';
import { stripPublicInput } from '../middleware/sanitize.js';
import { contactLimiter, subscribeLimiter, trackLimiter } from '../middleware/rateLimit.js';
import { contactRules, subscribeRules, trackRules } from '../validators/index.js';

const r = Router();

r.get('/public/portfolio', content.portfolio);
r.get('/public/github', content.github);
r.get('/search', content.globalSearch);

r.get('/projects', pub.listProjects);
r.get('/projects/:slug', pub.getProject);
r.get('/blog', pub.listPosts);
r.get('/blog/:slug', pub.getPost);

r.post('/contact', contactLimiter, stripPublicInput, contactRules, validate, msg.submitContact);
r.post('/subscribers', subscribeLimiter, subscribeRules, validate, msg.subscribe);
r.get('/subscribers/unsubscribe/:token', msg.unsubscribe);
r.post('/analytics/track', trackLimiter, trackRules, validate, track);

export default r;
