import mongoose from 'mongoose';
import auditPlugin from '../auditPlugin.js';

const schema = new mongoose.Schema({
  platform: { type: String, required: true, trim: true },
  campaignName: { type: String, required: true, trim: true },
  business: { type: mongoose.Schema.Types.ObjectId, ref: 'Business', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  budget: { type: Number, required: true, min: 0 },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  status: { type: String, enum: ['planned', 'active', 'completed'], default: 'planned' },
});

schema.plugin(auditPlugin);

export default mongoose.model('SocialMedia', schema);
