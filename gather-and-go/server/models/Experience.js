import mongoose from 'mongoose';
import { withSlug } from './shared.js';

const schema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  summary: String,
  coverImage: String,
}, { timestamps: true });
withSlug(schema, 'title');

export default mongoose.model('Experience', schema);
