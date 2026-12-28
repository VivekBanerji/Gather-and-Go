import HomeSlide from '../models/HomeSlide.js';
import Destination from '../models/Destination.js';
import Trip from '../models/Trip.js';
import Stay from '../models/Stay.js';
import { deleteFiles, filesOf } from '../utils/r2Files.js';

const notFound = (res) => res.status(404).json({ message: 'Homepage slide not found' });
const sources = {
  destination: { model: Destination, path: 'destinations' },
  trip: { model: Trip, path: 'trips' },
  stay: { model: Stay, path: 'stays' },
};

const withSourceDetails = async (input = {}) => {
  const { sourceType, sourceId } = input;
  if (!sourceType && !sourceId) return { ...input, order: input.order ?? 0 };

  const source = Object.hasOwn(sources, sourceType) ? sources[sourceType] : null;
  if (!source || !sourceId) {
    const error = new Error('Choose both a content type and an item');
    error.status = 400;
    throw error;
  }

  const listing = await source.model.findOne({ _id: sourceId, isPublished: true }).lean();
  if (!listing) {
    const error = new Error('The selected item must exist and be published');
    error.status = 400;
    throw error;
  }

  const title = listing.title || listing.name;
  return {
    ...input,
    order: input.order ?? 0,
    title: input.title || title,
    subtitle: input.subtitle || listing.summary || listing.description || '',
    ctaText: input.ctaText || `Explore ${title} →`,
    ctaLink: input.ctaLink || `/${source.path}/${listing.slug}`,
    coverImage: input.coverImage || listing.coverImage || '',
  };
};

export const listPublishedSlides = async (req, res) => {
  const slides = await HomeSlide.find({ isPublished: true }).sort({ order: 1, createdAt: 1 }).lean();
  const sourceIds = new Map(Object.keys(sources).map((type) => [
    type,
    slides.filter((slide) => slide.sourceType === type && slide.sourceId).map((slide) => slide.sourceId),
  ]));
  const availableSources = new Map(await Promise.all(Object.entries(sources).map(async ([type, source]) => {
    const ids = sourceIds.get(type);
    if (!ids.length) return [type, new Set()];
    const listings = await source.model.find({ _id: { $in: ids }, isPublished: true }).select('_id').lean();
    return [type, new Set(listings.map((listing) => String(listing._id)))];
  })));
  res.json(slides.filter((slide) => {
    if (!slide.sourceType && !slide.sourceId) return true;
    return availableSources.get(slide.sourceType)?.has(String(slide.sourceId));
  }));
};

export const listManagedSlides = async (req, res) => {
  const slides = await HomeSlide.find().sort({ order: 1, createdAt: 1 }).lean();
  res.json(slides);
};

export const createSlide = async (req, res) => {
  res.status(201).json(await HomeSlide.create(await withSourceDetails(req.body)));
};

export const updateSlide = async (req, res) => {
  const slide = await HomeSlide.findById(req.params.id);
  if (!slide) return notFound(res);

  const before = filesOf(slide);
  slide.set(await withSourceDetails(req.body));
  const saved = await slide.save();
  const after = new Set(filesOf(saved));
  await deleteFiles(before.filter((url) => !after.has(url)));
  res.json(saved);
};

export const deleteSlide = async (req, res) => {
  const slide = await HomeSlide.findById(req.params.id);
  if (!slide) return notFound(res);
  await deleteFiles(filesOf(slide));
  await slide.deleteOne();
  res.json({ message: 'Homepage slide deleted successfully' });
};
