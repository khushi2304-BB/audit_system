import { Router } from 'express';
import AuditLog from '../models/AuditLog.js';
import { requireAuth, requireAdmin } from '../auth.js';

const r = Router();

// Admin only: filter by user, date range, module, action. Paginated.
r.get('/', requireAuth, requireAdmin, async (req, res) => {
  const { user, module, action, from, to } = req.query;
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = 20;
  const q = {};
  if (user) q.userId = user;
  if (module) q.module = module;
  if (action) q.action = action;
  if (from || to) {
    q.timestamp = {};
    if (from) q.timestamp.$gte = new Date(from);
    if (to) q.timestamp.$lte = new Date(new Date(to).setHours(23, 59, 59, 999));
  }
  const [logs, total] = await Promise.all([
    AuditLog.find(q)
      .populate('userId', 'name email')
      .sort({ timestamp: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    AuditLog.countDocuments(q),
  ]);
  res.json({ logs, total, page, pages: Math.max(Math.ceil(total / limit), 1) });
});

export default r;
