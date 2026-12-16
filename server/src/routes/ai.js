import { Router } from 'express';
import { z } from 'zod';
import rateLimit from 'express-rate-limit';
import { requireAuth } from '../middleware/auth.js';
import { breakdownTask } from '../services/aiService.js';
const router = Router();
router.use(requireAuth, rateLimit({ windowMs: 60_000, limit: 20, message: { message: 'Too many AI requests. Wait a minute' } }));
const schema = z.object({ title: z.string().trim().min(3, 'Add a title with at least 3 characters').max(120), description: z.string().max(2000).optional() });
router.post('/breakdown', async (req, res, next) => {
  try { res.json(await breakdownTask(schema.parse(req.body))); } catch (e) { next(e); }
});
export default router;
