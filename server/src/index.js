import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import { als } from './context.js';
import { attachUser } from './auth.js';
import Business from './models/Business.js';
import Investment from './models/Investment.js';
import SocialMedia from './models/SocialMedia.js';
import authRoutes from './routes/auth.js';
import userRoutes, { recordView } from './routes/users.js';
import auditRoutes from './routes/audit.js';
import crud from './routes/crud.js';

// express 4 does not catch async errors itself
const wrap = (router) => {
  router.stack.forEach((layer) => {
    if (layer.route) {
      layer.route.stack.forEach((l) => {
        const fn = l.handle;
        if (fn.length < 4) l.handle = (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
      });
    }
  });
  return router;
};

const app = express();
app.set('trust proxy', true);
app.use(cors());
app.use(express.json());
app.use((req, res, next) => als.run({ ip: req.ip, userId: null }, next)); // audit context
app.use(attachUser);

app.use('/api/auth', wrap(authRoutes));
app.use('/api/users', wrap(userRoutes));
app.use('/api/audit', wrap(auditRoutes));

// Business detail page (anonymous visitors allowed) records a view
import { Router } from 'express';
const businessView = Router();
businessView.get('/:id', recordView('business'), async (req, res) => {
  const b = await Business.findById(req.params.id).populate('owner', 'name');
  if (!b) return res.status(404).json({ message: 'Business not found' });
  res.json(b);
});
app.use('/api/businesses', wrap(businessView));

app.use('/api/businesses', wrap(crud(Business, {
  ownerField: 'owner',
  fields: ['businessName', 'category', 'registrationNumber', 'address', 'description'],
  listAll: true,
})));
app.use('/api/investments', wrap(crud(Investment, {
  ownerField: 'investor',
  fields: ['amount', 'currency', 'business', 'date', 'status'],
  populate: [{ path: 'business', select: 'businessName' }],
})));
app.use('/api/social-media', wrap(crud(SocialMedia, {
  ownerField: 'userId',
  fields: ['platform', 'campaignName', 'business', 'budget', 'startDate', 'endDate', 'status'],
  populate: [{ path: 'business', select: 'businessName' }],
})));

app.use((err, req, res, next) => {
  if (err.name === 'ValidationError' || err.name === 'CastError') return res.status(400).json({ message: err.message });
  if (err.code === 11000) return res.status(409).json({ message: 'Email already registered' });
  console.error(err);
  res.status(500).json({ message: 'Server error' });
});

await mongoose.connect(process.env.MONGO_URI);
app.listen(process.env.PORT || 5000, () => console.log('Server running on port ' + (process.env.PORT || 5000)));
