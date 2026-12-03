import mongoose from 'mongoose';
import auditPlugin from '../auditPlugin.js';

const schema = new mongoose.Schema({
  amount: { type: Number, required: true, min: 0 },
  currency: { type: String, required: true, trim: true },
  investor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  business: { type: mongoose.Schema.Types.ObjectId, ref: 'Business', required: true },
  date: { type: Date, required: true },
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
});

schema.plugin(auditPlugin);

export default mongoose.model('Investment', schema);
