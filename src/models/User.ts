import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['student', 'admin'], default: 'student' },
  college: { type: String },
  skills: { type: String }, // Storing as JSON string to match previous schema, or could be Array
  profileImage: { type: String },
}, { timestamps: true });

export const User = mongoose.model('User', userSchema);
