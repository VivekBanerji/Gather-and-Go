import mongoose from 'mongoose';

export default mongoose.model('Enquiry', new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  phone: { type: String, required: true, trim: true, maxlength: 20 },
  email: { type: String, trim: true, maxlength: 150 },
  message: { type: String, maxlength: 2000 },
  trip: { type: mongoose.Schema.Types.ObjectId, ref: 'Trip' },
  stay: { type: mongoose.Schema.Types.ObjectId, ref: 'Stay' },
  status: { type: String, enum: ['new', 'contacted', 'booked'], default: 'new' },
  isRead: { type: Boolean, default: false },
}, { timestamps: true }));
