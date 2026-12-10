import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { Admin } from '../models/index.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

export const COOKIE_NAME = 'portfolio_token';

export const cookieOptions = () => ({
  httpOnly: true,
  secure: env.isProd || env.cookieSameSite === 'none',
  sameSite: env.cookieSameSite,
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: '/',
});

export const signToken = (id) => jwt.sign({ id }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });

export const protect = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization;
  const token = req.cookies?.[COOKIE_NAME] || (header?.startsWith('Bearer ') ? header.slice(7) : null);
  if (!token) throw new ApiError(401, 'Please sign in to continue');

  const decoded = jwt.verify(token, env.jwtSecret);
  const admin = await Admin.findById(decoded.id);
  if (!admin) throw new ApiError(401, 'This account no longer exists');
  req.admin = admin;
  next();
});

// Role-based authorization: authorize('admin') or authorize('admin', 'editor')
export const authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.admin?.role)) return next(new ApiError(403, 'You do not have permission to do that'));
  next();
};

// Lightweight CSRF defence for cookie auth: browsers cannot attach a custom header
// cross-site without a CORS preflight, which our allow-list rejects.
export const csrfGuard = (req, res, next) => {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  if (req.headers['x-requested-with'] !== 'XMLHttpRequest') {
    return next(new ApiError(403, 'Missing required request header'));
  }
  next();
};
