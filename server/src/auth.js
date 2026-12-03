import jwt from 'jsonwebtoken';
import { getContext } from './context.js';

export const signToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });

// Runs on every request: if a valid token is present, attach the user and record them in the audit context.
export function attachUser(req, res, next) {
  const header = req.headers.authorization || '';
  if (header.startsWith('Bearer ')) {
    try {
      const p = jwt.verify(header.slice(7), process.env.JWT_SECRET);
      req.user = { id: p.id, role: p.role };
      getContext().userId = p.id;
    } catch {
      /* invalid token = treated as anonymous */
    }
  }
  next();
}

export const requireAuth = (req, res, next) =>
  req.user ? next() : res.status(401).json({ message: 'Login required' });

export const requireAdmin = (req, res, next) =>
  req.user?.role === 'admin' ? next() : res.status(403).json({ message: 'Admin only' });
