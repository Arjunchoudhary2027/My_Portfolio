import rateLimit from 'express-rate-limit';

const make = (windowMs, limit, message) =>
  rateLimit({
    windowMs,
    limit,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { success: false, message },
  });

export const apiLimiter = make(15 * 60 * 1000, 600, 'Too many requests. Please try again later.');
export const loginLimiter = make(15 * 60 * 1000, 10, 'Too many sign-in attempts. Try again in 15 minutes.');
export const contactLimiter = make(60 * 60 * 1000, 5, 'You have sent several messages already. Please try again later.');
export const subscribeLimiter = make(60 * 60 * 1000, 10, 'Too many attempts. Please try again later.');
export const trackLimiter = make(60 * 1000, 60, 'Too many requests.');
