import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { AppError } from './error.js';
export const requireAuth = (req, res, next) => {
  const h = req.headers.authorization || '';
  if (!h.startsWith('Bearer ')) return next(new AppError(401, 'Sign in to continue'));
  try { req.userId = jwt.verify(h.slice(7), env.jwtSecret).id; next(); }
  catch { next(new AppError(401, 'Session expired. Sign in again')); }
};
export const signToken = (id) => jwt.sign({ id }, env.jwtSecret, { expiresIn: env.jwtExpires });
