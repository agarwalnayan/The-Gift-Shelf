import crypto from 'crypto';
import ApiError from '../utils/ApiError.js';

/**
 * CSRF protection middleware using double-submit cookie pattern.
 *
 * On login, the backend sets a `csrf-token` cookie (readable by JS).
 * The frontend must send the same value as `X-CSRF-Token` header on
 * all state-changing requests (POST, PUT, PATCH, DELETE).
 *
 * Safe methods (GET, HEAD, OPTIONS) are exempt.
 * Unauthenticated routes (login, register, forgot-password) are exempt.
 */
const STATE_CHANGING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);
const EXEMPT_PATHS = new Set([
  '/api/v1/auth/login',
  '/api/v1/auth/register',
  '/api/v1/auth/forgot-password',
  '/api/v1/auth/reset-password',
  '/api/v1/auth/logout',
]);

export const csrfToken = (req, res, next) => {
  // Generate and set CSRF token cookie on login responses handled elsewhere.
  // This middleware just validates incoming requests.
  next();
};

export const csrfProtection = (req, res, next) => {
  // Skip for safe methods
  if (!STATE_CHANGING_METHODS.has(req.method)) {
    return next();
  }

  // Skip exempt paths (public auth endpoints)
  const path = req.path;
  if (EXEMPT_PATHS.has(path)) {
    return next();
  }

  // Skip if no user session (public endpoints handled elsewhere)
  if (!req.user) {
    return next();
  }

  const cookieToken = req.cookies?.csrfToken;
  const headerToken = req.headers['x-csrf-token'];

  if (!cookieToken || !headerToken || cookieToken !== headerToken) {
    throw new ApiError(403, 'CSRF token missing or invalid');
  }

  next();
};

export const generateCsrfToken = () => crypto.randomBytes(32).toString('hex');

export const setCsrfCookie = (res, token) => {
  res.cookie('csrfToken', token, {
    httpOnly: false, // frontend needs to read it
    sameSite: 'strict',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    path: '/',
  });
};

export const clearCsrfCookie = (res) => {
  res.clearCookie('csrfToken', { path: '/' });
};
