import { filesOf, deleteFiles } from '../utils/r2Files.js';
const notFound = (res) => res.status(404).json({ message: 'Not found' });
const canViewUnpublished = (req) => ['admin', 'coadmin'].includes(req.user?.role);

const listingView = (doc, req) => {
  const value = typeof doc.toObject === 'function' ? doc.toObject() : doc;
  if (['admin', 'coadmin'].includes(req.user?.role) || !Array.isArray(value.slots)) return value;
  return {
    ...value,
    slots: value.slots.map(({ _id, slotName, startDate, endDate, capacity, bookedCount }) => ({
      _id, slotName, startDate, endDate,
      availableSeats: Math.max(0, capacity - (bookedCount || 0)),
    })),
  };
};

export const crud = (Model, populate = '') => ({
  async list(req, res) {
    const filter = canViewUnpublished(req) ? {} : { isPublished: true };
    const { destination } = req.query;
    if (typeof destination === 'string' && Model.schema.path('destination'))
      filter.destination = destination;
    const docs = await Model.find(filter).populate(populate).sort('-createdAt');
    res.json(docs.map((doc) => listingView(doc, req)));
  },
  async getBySlug(req, res) {
    const filter = { slug: req.params.slug };
    if (!canViewUnpublished(req)) filter.isPublished = true;
    const doc = await Model.findOne(filter).populate(populate);
    return doc ? res.json(listingView(doc, req)) : notFound(res);
  },
  async create(req, res) {
    res.status(201).json(await Model.create(req.body));
  },
  async update(req, res) {
    const doc = await Model.findById(req.params.id);
    if (!doc) return notFound(res);
    const before = filesOf(doc);
    doc.set(req.body);
    const saved = await doc.save();
    const after = new Set(filesOf(saved));
    await deleteFiles(before.filter((url) => !after.has(url)));
    res.json(saved);
  },
  async remove(req, res) {
    const doc = await Model.findById(req.params.id);
    if (!doc) return notFound(res);
    await deleteFiles(filesOf(doc));
    await doc.deleteOne();
    res.json({ message: `${Model.modelName} deleted successfully` });
  },
});
