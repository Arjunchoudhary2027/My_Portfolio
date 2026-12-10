import { body } from 'express-validator';

export const loginRules = [
  body('email').isEmail().withMessage('Enter a valid email address').normalizeEmail(),
  body('password').isString().notEmpty().withMessage('Password is required'),
];

export const passwordRules = [
  body('currentPassword').isString().notEmpty().withMessage('Current password is required'),
  body('newPassword')
    .isString()
    .isLength({ min: 10, max: 100 })
    .withMessage('New password must be at least 10 characters')
    .matches(/[A-Za-z]/)
    .withMessage('New password must include a letter')
    .matches(/\d/)
    .withMessage('New password must include a number'),
];

export const contactRules = [
  body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Name must be 2-80 characters'),
  body('email').trim().isEmail().withMessage('Enter a valid email address').isLength({ max: 120 }),
  body('message').trim().isLength({ min: 10, max: 3000 }).withMessage('Message must be 10-3000 characters'),
];

export const subscribeRules = [body('email').trim().isEmail().withMessage('Enter a valid email address').normalizeEmail()];

export const newsletterRules = [
  body('subject').trim().isLength({ min: 3, max: 120 }).withMessage('Subject must be 3-120 characters'),
  body('body').trim().isLength({ min: 10, max: 10000 }).withMessage('Message must be at least 10 characters'),
];

export const trackRules = [
  body('path').isString().isLength({ min: 1, max: 300 }),
  body('referrer').optional({ values: 'falsy' }).isString().isLength({ max: 300 }),
];
