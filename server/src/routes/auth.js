import { Router } from 'express';
import { z } from 'zod';
import User from '../models/User.js';
import { signToken, requireAuth } from '../middleware/auth.js';
import { AppError } from '../middleware/error.js';
const router = Router();
const registerSchema = z.object({
  name: z.string().trim().min(2).max(60),
  email: z.string().trim().email(),
  password: z.string().min(8, 'Password must be at least 8 characters').max(72),
});
const loginSchema = z.object({ email: z.string().trim().email(), password: z.string().min(1) });
const pub = (u) => ({ id: u._id, name: u.name, email: u.email });

router.post('/register', async (req, res, next) => {
  try {
    const body = registerSchema.parse(req.body);
    const user = await User.create(body);
    res.status(201).json({ token: signToken(user._id), user: pub(user) });
  } catch (e) { next(e); }
});
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = loginSchema.parse(req.body);
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.matches(password))) throw new AppError(401, 'Incorrect email or password');
    res.json({ token: signToken(user._id), user: pub(user) });
  } catch (e) { next(e); }
});
router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) throw new AppError(401, 'Account not found');
    res.json({ user: pub(user) });
  } catch (e) { next(e); }
});
export default router;
