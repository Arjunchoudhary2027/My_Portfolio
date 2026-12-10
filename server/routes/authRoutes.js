import { Router } from 'express';
import * as auth from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
import { loginLimiter } from '../middleware/rateLimit.js';
import { validate } from '../middleware/validate.js';
import { loginRules, passwordRules } from '../validators/index.js';

const r = Router();
r.post('/login', loginLimiter, loginRules, validate, auth.login);
r.post('/logout', auth.logout);
r.get('/me', protect, auth.me);
r.put('/password', protect, passwordRules, validate, auth.changePassword);
export default r;
