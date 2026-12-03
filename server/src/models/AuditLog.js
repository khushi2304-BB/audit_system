import mongoose from 'mongoose';

const auditLogSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  action: { type: String, enum: ['create', 'update', 'delete', 'login', 'login_failed', 'logout'], required: true },
  module: { type: String, enum: ['User', 'Business', 'Investment', 'Views', 'SocialMedia'], required: true },
  entityId: { type: mongoose.Schema.Types.ObjectId, default: null },
  oldValue: { type: mongoose.Schema.Types.Mixed, default: null },
  newValue: { type: mongoose.Schema.Types.Mixed, default: null },
  ipAddress: { type: String },
  timestamp: { type: Date, default: Date.now },
});

export default mongoose.model('AuditLog', auditLogSchema);
