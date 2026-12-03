import { Router } from 'express';
import User from '../models/User.js';
import Business from '../models/Business.js';
import Investment from '../models/Investment.js';
import SocialMedia from '../models/SocialMedia.js';
import Views from '../models/Views.js';
import { requireAuth, requireAdmin } from '../auth.js';

const r = Router();

// Views middleware: every visit creates a Views record (audited by the plugin).
export const recordView = (entityType) => async (req, res, next) => {
  await Views.create({ entityType, entityId: req.params.id, viewer: req.user?.id || null });
  next();
};

// Admin: user list (used by the audit log filter)
r.get('/', requireAuth, requireAdmin, async (req, res) => {
  res.json(await User.find().select('name email').sort({ name: 1 }));
});

// Profile page (anonymous visitors allowed). Private details only for the owner/admin.
r.get('/:id', recordView('profile'), async (req, res) => {
  const user = await User.findById(req.params.id).select('-password');
  if (!user) return res.status(404).json({ message: 'User not found' });
  const own = req.user && (req.user.id === String(user._id) || req.user.role === 'admin');
  const out = { id: user._id, name: user.name, linkedin: user.linkedin, website: user.website, whatsapp: user.whatsapp };
  if (!own) return res.json(out);
  out.email = user.email;
  out.role = user.role;
  out.own = true;
  out.businesses = await Business.find({ owner: user._id });
  out.investments = await Investment.find({ investor: user._id }).populate('business', 'businessName');
  out.campaigns = await SocialMedia.find({ userId: user._id }).populate('business', 'businessName');
  res.json(out);
});

const allowed = (req, res, next) =>
  req.user.id === req.params.id || req.user.role === 'admin' ? next() : res.status(403).json({ message: 'Not allowed' });

r.put('/:id', requireAuth, allowed, async (req, res) => {
  const body = {};
  for (const f of ['name', 'linkedin', 'website', 'whatsapp']) if (f in req.body) body[f] = req.body[f];
  const user = await User.findOneAndUpdate({ _id: req.params.id }, body, { new: true, runValidators: true });
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json({ ok: true });
});

r.delete('/:id', requireAuth, allowed, async (req, res) => {
  await User.findOneAndDelete({ _id: req.params.id });
  res.json({ ok: true });
});

export default r;
