import mongoose from 'mongoose';
import { media, withSlug } from './shared.js';
import slotSchema from './slot.js';

const schema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  destination: { type: mongoose.Schema.Types.ObjectId, ref: 'Destination', required: true },
  summary: String,
  price: { type: Number, min: 0 },
  coverImage: String,
  gallery: [media],
  itinerary: [{ day: Number, title: String, details: String }],
  journey: [{ name: { type: String, required: true }, note: String, media: String }],
  slots: { type: [slotSchema], default: [] },
}, { timestamps: true });
withSlug(schema, 'title');

export default mongoose.model('Trip', schema);
