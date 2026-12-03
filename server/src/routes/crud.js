import { Router } from 'express';
import { requireAuth } from '../auth.js';

// Generic CRUD router. Create/update/delete are audited automatically by the Mongoose plugin.
export default function crud(Model, { ownerField, fields, populate, listAll = false }) {
  const r = Router();
  r.use(requireAuth);

  const pick = (body) => Object.fromEntries(fields.filter((f) => f in body).map((f) => [f, body[f]]));
  const canEdit = (req, doc) => req.user.role === 'admin' || String(doc[ownerField]) === req.user.id;

  r.get('/', async (req, res) => {
    const q = listAll && !req.query.mine ? {} : { [ownerField]: req.user.id };
    res.json(await Model.find(q).populate(populate || []).sort({ _id: -1 }));
  });

  r.post('/', async (req, res) => {
    const doc = await Model.create({ ...pick(req.body), [ownerField]: req.user.id });
    res.status(201).json(doc);
  });

  r.put('/:id', async (req, res) => {
    const existing = await Model.findById(req.params.id);
    if (!existing) return res.status(404).json({ message: 'Not found' });
    if (!canEdit(req, existing)) return res.status(403).json({ message: 'Not allowed' });
    const doc = await Model.findOneAndUpdate({ _id: req.params.id }, pick(req.body), {
      new: true,
      runValidators: true,
    });
    res.json(doc);
  });

  r.delete('/:id', async (req, res) => {
    const existing = await Model.findById(req.params.id);
    if (!existing) return res.status(404).json({ message: 'Not found' });
    if (!canEdit(req, existing)) return res.status(403).json({ message: 'Not allowed' });
    await Model.findOneAndDelete({ _id: req.params.id });
    res.json({ ok: true });
  });

  return r;
}
