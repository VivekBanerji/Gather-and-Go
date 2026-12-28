import mongoose from 'mongoose';

const schema = new mongoose.Schema({
  _id: { type: String, default: 'payment' },
  qrImage: { type: String, default: '', maxlength: 2048 },
  paymentPhone: { type: String, default: '', trim: true, maxlength: 40 },
}, { timestamps: true });

export default mongoose.model('PaymentSettings', schema);
