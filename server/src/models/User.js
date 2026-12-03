import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import auditPlugin from '../auditPlugin.js';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, minlength: 6 },
  linkedin: { type: String, trim: true },
  website: { type: String, trim: true },
  whatsapp: { type: String, trim: true },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
});

userSchema.pre('save', async function () {
  if (this.isModified('password')) this.password = await bcrypt.hash(this.password, 10);
});

userSchema.plugin(auditPlugin);

export default mongoose.model('User', userSchema);
