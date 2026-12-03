import 'dotenv/config';
import mongoose from 'mongoose';
import User from '../src/models/User.js';

// Usage: npm run make-admin -- user@example.com
const email = process.argv[2];
if (!email) {
  console.error('Usage: npm run make-admin -- <email>');
  process.exit(1);
}
await mongoose.connect(process.env.MONGO_URI);
// Optional: npm run make-admin -- <email> <password> [name]  (creates the user if missing; password hashed by the model)
const password = process.argv[3];
const name = process.argv[4] || 'Admin';
let u = await User.findOne({ email: email.toLowerCase() });
if (!u && password) {
  u = new User({ name, email, password, role: 'admin' });
  await u.save();
} else if (u) {
  u.role = 'admin';
  if (password) u.password = password;
  await u.save();
}
console.log(u ? `${u.email} is now admin` : 'User not found');
await mongoose.disconnect();
