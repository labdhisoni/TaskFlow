import { Router } from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';
import Task from '../models/Task.js';
import { requireAuth } from '../middleware/auth.js';
import { AppError } from '../middleware/error.js';
const router = Router();
router.use(requireAuth); // every task route is private and scoped to req.userId

const base = z.object({
  title: z.string().trim().min(1, 'Title is required').max(120),
  description: z.string().max(2000).optional(),
  status: z.enum(['todo', 'in-progress', 'done']).optional(),
  priority: z.enum(['low', 'medium', 'high']).optional(),
  category: z.string().trim().min(1).max(40).optional(),
  deadline: z.string().datetime({ offset: true }).or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)).nullable().optional(),
  subtasks: z.array(z.object({ title: z.string().trim().min(1).max(200), done: z.boolean().optional() })).max(30).optional(),
});
const createSchema = base;
const updateSchema = base.partial().refine((o) => Object.keys(o).length > 0, 'Send at least one field');
const listSchema = z.object({
  q: z.string().max(100).optional(),
  status: z.enum(['todo', 'in-progress', 'done']).optional(),
  priority: z.enum(['low', 'medium', 'high']).optional(),
  category: z.string().max(40).optional(),
  sort: z.enum(['createdAt', 'deadline', 'priority', 'title']).default('createdAt'),
  order: z.enum(['asc', 'desc']).default('desc'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
});
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const rank = { low: 1, medium: 2, high: 3 };

router.get('/', async (req, res, next) => {
  try {
    const { q, status, priority, category, sort, order, page, limit } = listSchema.parse(req.query);
    const filter = { user: req.userId };
    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (category) filter.category = category;
    if (q) filter.$or = [{ title: new RegExp(esc(q), 'i') }, { description: new RegExp(esc(q), 'i') }];
    const dir = order === 'asc' ? 1 : -1;
    let tasks, total;
    if (sort === 'priority') { // enum stored as strings, so rank in memory for the page window
      const all = await Task.find(filter).lean();
      all.sort((a, b) => (rank[a.priority] - rank[b.priority]) * dir);
      total = all.length; tasks = all.slice((page - 1) * limit, page * limit);
    } else {
      [tasks, total] = await Promise.all([
        Task.find(filter).sort({ [sort]: dir, _id: -1 }).skip((page - 1) * limit).limit(limit).lean(),
        Task.countDocuments(filter),
      ]);
    }
    res.json({ tasks, total, page, pages: Math.max(1, Math.ceil(total / limit)) });
  } catch (e) { next(e); }
});

router.get('/stats', async (req, res, next) => {
  try {
    const user = new mongoose.Types.ObjectId(req.userId);
    const [byStatus, byCategory, overdue] = await Promise.all([
      Task.aggregate([{ $match: { user } }, { $group: { _id: '$status', n: { $sum: 1 } } }]),
      Task.aggregate([{ $match: { user } }, { $group: { _id: '$category', n: { $sum: 1 } } }, { $sort: { n: -1 } }, { $limit: 6 }]),
      Task.countDocuments({ user, status: { $ne: 'done' }, deadline: { $lt: new Date() } }),
    ]);
    const s = Object.fromEntries(byStatus.map((x) => [x._id, x.n]));
    const counts = { todo: s.todo || 0, 'in-progress': s['in-progress'] || 0, done: s.done || 0 };
    const total = counts.todo + counts['in-progress'] + counts.done;
    res.json({ total, ...counts, overdue, completion: total ? Math.round((counts.done / total) * 100) : 0,
      categories: byCategory.map((c) => ({ name: c._id, count: c.n })) });
  } catch (e) { next(e); }
});

router.post('/', async (req, res, next) => {
  try {
    const task = await Task.create({ ...createSchema.parse(req.body), user: req.userId });
    res.status(201).json({ task });
  } catch (e) { next(e); }
});
router.get('/:id', async (req, res, next) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.userId });
    if (!task) throw new AppError(404, 'Task not found');
    res.json({ task });
  } catch (e) { next(e); }
});
router.patch('/:id', async (req, res, next) => {
  try {
    const task = await Task.findOneAndUpdate({ _id: req.params.id, user: req.userId }, { $set: updateSchema.parse(req.body) }, { new: true, runValidators: true });
    if (!task) throw new AppError(404, 'Task not found');
    res.json({ task });
  } catch (e) { next(e); }
});
router.delete('/:id', async (req, res, next) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.userId });
    if (!task) throw new AppError(404, 'Task not found');
    res.status(204).end();
  } catch (e) { next(e); }
});
export default router;
