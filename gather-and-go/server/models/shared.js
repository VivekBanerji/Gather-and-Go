import { slugify } from '../utils/slugify.js';

export const media = {
  url: { type: String, required: true },
  type: { type: String, enum: ['image', 'video'], default: 'image' },
};

export const withSlug = (schema, from) => {
  schema.add({
    slug: { type: String, unique: true, index: true },
    isPublished: { type: Boolean, default: false },
  });
  schema.pre('validate', function () {
    if (!this.slug && this[from]) this.slug = slugify(this[from]);
  });
};
