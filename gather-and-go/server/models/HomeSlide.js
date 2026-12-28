import mongoose from 'mongoose';

const schema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 100 },
  subtitle: { type: String, required: true, trim: true, maxlength: 400 },
  ctaText: { type: String, required: true, trim: true, maxlength: 60 },
  ctaLink: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200,
    match: [/^\/(?!\/)/, 'Button link must be a site path beginning with one slash'],
  },
  sourceType: { type: String, enum: ['destination', 'trip', 'stay'], default: null },
  sourceId: { type: mongoose.Schema.Types.ObjectId, default: null },
  coverImage: { type: String, required: true, trim: true, maxlength: 2048 },
  order: { type: Number, default: 0, min: 0 },
  isPublished: { type: Boolean, default: false },
}, { timestamps: true });

schema.pre('validate', function () {
  if (Boolean(this.sourceType) !== Boolean(this.sourceId))
    this.invalidate('sourceId', 'Select both a content type and an item');
});

export default mongoose.model('HomeSlide', schema);
