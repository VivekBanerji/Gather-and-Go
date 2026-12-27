import mongoose from 'mongoose';
import { withSlug } from './shared.js';
import slotSchema from './slot.js';

const schema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  kind: { type: String, enum: ['Resort', 'Cottage', 'Homestay', 'Retreat'], default: 'Homestay' },
  destination: { type: mongoose.Schema.Types.ObjectId, ref: 'Destination' },
  summary: String,
  coverImage: String,
  price: { type: Number, min: 0 },
  description: String,
  slots: { type: [slotSchema], default: [] },
}, { timestamps: true });
withSlug(schema, 'name');

export default mongoose.model('Stay', schema);
