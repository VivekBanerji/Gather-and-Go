import mongoose from 'mongoose';

const slotSchema = new mongoose.Schema({
  slotName: { type: String, required: true, trim: true, maxlength: 120 },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  capacity: { type: Number, required: true, min: 1, max: 500 },
  bookedCount: { type: Number, default: 0, min: 0 },
  assignedInstructor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
});

slotSchema.pre('validate', function () {
  if (this.startDate && this.endDate && this.endDate < this.startDate)
    this.invalidate('endDate', 'End date must be on or after the start date');
});

export default slotSchema;
