import mongoose from 'mongoose';
import auditPlugin from '../auditPlugin.js';

const schema = new mongoose.Schema({
  entityType: { type: String, enum: ['profile', 'business'], required: true },
  entityId: { type: mongoose.Schema.Types.ObjectId, required: true },
  viewer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null }, // null = anonymous
  timestamp: { type: Date, default: Date.now },
});

schema.plugin(auditPlugin);

export default mongoose.model('Views', schema);
