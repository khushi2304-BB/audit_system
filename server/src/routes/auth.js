import { Router } from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { signToken, requireAuth } from '../auth.js';
import { writeAudit } from '../auditPlugin.js';

const r = Router();
const publicUser = (u) => ({ id: u._id, name: u.name, email: u.email, role: u.role });

r.post('/signup', async (req, res) => {
  const { name, email, password, linkedin, website, whatsapp } = req.body;
  const user = await User.create({ name, email, password, linkedin, website, whatsapp }); // audited by plugin
  res.status(201).json({ token: signToken(user), user: publicUser(user) });
});

r.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: String(email || '').toLowerCase() });
  if (!user || !(await bcrypt.compare(String(password || ''), user.password))) {
    await writeAudit({
      module: 'User',
      action: 'login_failed',
      entityId: user?._id || null,
      newValue: { email },
      userId: user?._id || null,
    });
    return res.status(401).json({ message: 'Invalid email or password' });
  }
  await writeAudit({ module: 'User', action: 'login', entityId: user._id, userId: user._id });
  res.json({ token: signToken(user), user: publicUser(user) });
});

r.post('/logout', requireAuth, async (req, res) => {
  await writeAudit({ module: 'User', action: 'logout', entityId: req.user.id });
  res.json({ ok: true });
});

export default r;
