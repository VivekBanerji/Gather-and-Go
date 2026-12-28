import mongoose from 'mongoose';
import { calculateBookingAmounts } from '../utils/bookingAmounts.js';

const touristSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 120 },
  phone: { type: String, trim: true, maxlength: 30 },
  email: { type: String, trim: true, lowercase: true, maxlength: 150 },
  age: { type: Number, min: 0, max: 120 },
  gender: { type: String, enum: ['', 'female', 'male', 'non_binary', 'prefer_not_to_say'], default: '' },
  emergencyContact: { type: String, trim: true, maxlength: 200 },
  emergencyNotes: { type: String, trim: true, maxlength: 1000 },
  idProofUrl: { type: String, maxlength: 2048 },
});

const schema = new mongoose.Schema({
  listingType: { type: String, required: true, enum: ['trip', 'stay'] },
  listingModel: { type: String, required: true, enum: ['Trip', 'Stay'] },
  listingId: { type: mongoose.Schema.Types.ObjectId, required: true, refPath: 'listingModel' },
  slotId: { type: mongoose.Schema.Types.ObjectId },
  customerName: { type: String, required: true, trim: true, maxlength: 120 },
  email: { type: String, required: true, trim: true, lowercase: true, maxlength: 150 },
  phone: { type: String, required: true, trim: true, maxlength: 30 },
  guests: { type: Number, required: true, min: 1, max: 50 },
  bookingType: { type: String, required: true, enum: ['full', 'reservation_1_3'] },
  paymentMethod: { type: String, enum: ['qr', 'offline'], default: 'offline' },
  totalAmount: { type: Number, required: true, min: 0 },
  depositAmount: { type: Number, required: true, min: 0 },
  paidAmount: { type: Number, default: 0, min: 0 },
  balanceAmount: { type: Number, required: true, min: 0 },
  paymentStatus: { type: String, required: true, enum: ['pending', 'partial', 'paid'], default: 'pending' },
  bookingStatus: { type: String, required: true, enum: ['pending', 'confirmed', 'cancelled'], default: 'pending' },
  addedBy: { type: String, required: true, enum: ['public', 'admin'], default: 'public' },
  tourists: { type: [touristSchema], default: [] },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

schema.pre('validate', function () {
  const amounts = calculateBookingAmounts({
    totalAmount: this.totalAmount,
    paidAmount: this.paidAmount,
    bookingType: this.bookingType,
  });
  this.depositAmount = amounts.depositAmount;
  this.balanceAmount = amounts.balanceAmount;
  this.paymentStatus = amounts.paymentStatus;
});

schema.index({ listingType: 1, listingId: 1, slotId: 1, bookingStatus: 1 });
schema.index({ bookingType: 1, paymentStatus: 1 });

export default mongoose.model('Booking', schema);
