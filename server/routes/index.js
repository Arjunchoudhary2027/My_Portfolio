import { Router } from 'express';
import publicRoutes from './publicRoutes.js';
import authRoutes from './authRoutes.js';
import adminRoutes from './adminRoutes.js';
import { csrfGuard } from '../middleware/auth.js';

const r = Router();
r.get('/health', (req, res) => res.json({ success: true, data: { status: 'ok', uptime: process.uptime() } }));
r.use(csrfGuard);
r.use('/auth', authRoutes);
r.use('/admin', adminRoutes);
r.use('/', publicRoutes);
export default r;
