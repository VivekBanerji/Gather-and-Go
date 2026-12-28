import mongoose from 'mongoose';
import { media, withSlug } from './shared.js';
import slotSchema from './slot.js';

const schema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  destination: { type: mongoose.Schema.Types.ObjectId, ref: 'Destination', required: true },
  summary: String,
  price: { type: Number, min: 0 },
  dateStatus: { type: String, enum: ['fixed', 'expected', 'coming_soon'], default: 'coming_soon' },
  startDate: Date,
  endDate: Date,
  expectedDateLabel: { type: String, trim: true, maxlength: 100 },
  coverImage: String,
  gallery: [media],
  itinerary: [{ day: Number, title: String, details: String }],
  journey: [{ name: { type: String, required: true }, note: String, media: String }],
  slots: { type: [slotSchema], default: [] },
}, { timestamps: true });
withSlug(schema, 'title');

schema.pre('validate', function () {
  if (this.dateStatus === 'fixed') {
    if (!this.startDate) this.invalidate('startDate', 'Start date is required for a fixed schedule');
    if (!this.endDate) this.invalidate('endDate', 'End date is required for a fixed schedule');
    if (this.startDate && this.endDate && this.endDate < this.startDate)
      this.invalidate('endDate', 'End date must be on or after the start date');
  } else {
    this.startDate = undefined;
    this.endDate = undefined;
  }
  if (this.dateStatus !== 'expected') this.expectedDateLabel = undefined;
});

export default mongoose.model('Trip', schema);
