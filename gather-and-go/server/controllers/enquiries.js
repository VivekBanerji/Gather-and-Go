import Enquiry from '../models/Enquiry.js';

export const submit = async (req, res) => {
  const { name, phone, email, message, trip } = req.body ?? {};
  await Enquiry.create({ name, phone, email, message, trip: trip || undefined });
  res.status(201).json({ message: 'Thanks, we will contact you soon.' });
};

export const list = async (req, res) =>
  res.json(await Enquiry.find().populate('trip', 'title').sort('-createdAt'));

export const setStatus = async (req, res) => {
  const doc = await Enquiry.findByIdAndUpdate(
    req.params.id, { status: req.body?.status }, { new: true, runValidators: true });
  return doc ? res.json(doc) : res.status(404).json({ message: 'Not found' });
};
