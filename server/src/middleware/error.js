import { ZodError } from 'zod';
export class AppError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
export const notFound = (req, res) => res.status(404).json({ message: `Route ${req.method} ${req.originalUrl} not found` });
export const errorHandler = (err, req, res, next) => {
  if (err instanceof ZodError)
    return res.status(400).json({ message: 'Validation failed', errors: err.issues.map((i) => ({ field: i.path.join('.'), message: i.message })) });
  if (err.name === 'CastError') return res.status(400).json({ message: 'Invalid id' });
  if (err.code === 11000) return res.status(409).json({ message: 'Email already registered' });
  const status = err.status || 500;
  if (status === 500) console.error(err);
  res.status(status).json({ message: status === 500 ? 'Something went wrong on the server' : err.message });
};
