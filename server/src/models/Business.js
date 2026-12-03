import mongoose from 'mongoose';
import auditPlugin from '../auditPlugin.js';

const schema = new mongoose.Schema({
  businessName: { type: String, required: true, trim: true },
  category: { type: String, required: true, trim: true },
  registrationNumber: { type: String, trim: true },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  address: { type: String, trim: true },
  description: { type: String, trim: true },
});

schema.plugin(auditPlugin);

export default mongoose.model('Business', schema);
