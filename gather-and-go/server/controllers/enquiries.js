import Enquiry from '../models/Enquiry.js';

export const submit = async (req, res) => {
  const { name, phone, email, message, trip, stay } = req.body ?? {};
  if (trip && stay)
    return res.status(400).json({ message: 'Choose a trip or a stay for this enquiry' });
  await Enquiry.create({
    name, phone, email, message,
    trip: trip || undefined,
    stay: stay || undefined,
  });
  res.status(201).json({ message: 'Thanks, we will contact you soon.' });
};

const populateEnquiry = (query) => query.populate([
  {
    path: 'trip',
    select: 'title destination',
    populate: { path: 'destination', select: 'name' },
  },
  {
    path: 'stay',
    select: 'name destination',
    populate: { path: 'destination', select: 'name' },
  },
]);

export const list = async (req, res) =>
  res.json(await populateEnquiry(Enquiry.find()).sort('-createdAt'));

export const notifications = async (req, res) => {
  const [unreadCount, latest] = await Promise.all([
    Enquiry.countDocuments({ isRead: { $ne: true } }),
    populateEnquiry(Enquiry.find()).sort('-createdAt').limit(5).lean(),
  ]);
  res.json({ unreadCount, latest });
};

export const markAllRead = async (req, res) => {
  const result = await Enquiry.updateMany(
    { isRead: { $ne: true } },
    { $set: { isRead: true } },
  );
  res.json({ markedRead: result.modifiedCount });
};

export const setStatus = async (req, res) => {
  const doc = await Enquiry.findByIdAndUpdate(
    req.params.id, { status: req.body?.status }, { new: true, runValidators: true });
  return doc ? res.json(doc) : res.status(404).json({ message: 'Not found' });
};
