import mongoose from 'mongoose';

const schema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 120 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 150 },
  passwordHash: { type: String, required: true },
  role: { type: String, required: true, enum: ['admin', 'coadmin', 'instructor'] },
  phone: { type: String, trim: true, maxlength: 30 },
  specialization: { type: String, trim: true, maxlength: 200 },
  notes: { type: String, trim: true, maxlength: 2000 },
  idProofUrl: { type: String, maxlength: 2048 },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

export default mongoose.model('User', schema);
