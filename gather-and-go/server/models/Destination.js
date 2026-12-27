import mongoose from 'mongoose';
import { media, withSlug } from './shared.js';

const schema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  summary: String,
  description: String,
  coverImage: String,
  gallery: [media],
}, { timestamps: true });
withSlug(schema, 'name');

export default mongoose.model('Destination', schema);
