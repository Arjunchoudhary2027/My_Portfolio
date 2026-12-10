import { Admin } from '../models/index.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { ok } from '../utils/apiResponse.js';
import { COOKIE_NAME, cookieOptions, signToken } from '../middleware/auth.js';

const MAX_ATTEMPTS = 5;
const LOCK_MS = 15 * 60 * 1000;
const view = (a) => ({ id: a._id, name: a.name, email: a.email, role: a.role });

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const admin = await Admin.findOne({ email }).select('+password +loginAttempts +lockUntil');
  const invalid = new ApiError(401, 'Incorrect email or password');

  if (admin?.lockUntil && admin.lockUntil > new Date()) {
    throw new ApiError(423, 'Account temporarily locked after too many attempts. Try again in a few minutes.');
  }
  if (!admin || !(await admin.comparePassword(password))) {
    if (admin) {
      admin.loginAttempts += 1;
      if (admin.loginAttempts >= MAX_ATTEMPTS) {
        admin.lockUntil = new Date(Date.now() + LOCK_MS);
        admin.loginAttempts = 0;
      }
      await admin.save({ validateBeforeSave: false });
    }
    throw invalid;
  }

  admin.loginAttempts = 0;
  admin.lockUntil = undefined;
  admin.lastLoginAt = new Date();
  await admin.save({ validateBeforeSave: false });

  res.cookie(COOKIE_NAME, signToken(admin._id), cookieOptions());
  ok(res, view(admin), 'Signed in');
});

export const logout = (req, res) => {
  res.clearCookie(COOKIE_NAME, { ...cookieOptions(), maxAge: undefined });
  ok(res, null, 'Signed out');
};

export const me = (req, res) => ok(res, view(req.admin));

export const changePassword = asyncHandler(async (req, res) => {
  const admin = await Admin.findById(req.admin._id).select('+password');
  if (!(await admin.comparePassword(req.body.currentPassword))) throw new ApiError(400, 'Current password is incorrect');
  admin.password = req.body.newPassword;
  await admin.save();
  ok(res, null, 'Password updated');
});
