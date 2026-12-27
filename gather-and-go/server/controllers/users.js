import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import User from '../models/User.js';

const publicFields = '_id name email role phone specialization notes idProofUrl isActive createdAt';
const validEmail = (email) => typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
const validPassword = (password) => typeof password === 'string' && password.length >= 10;

const listUsers = (role) => User.find({ role }).select(publicFields).sort('name');

export const listInstructors = async (req, res) => res.json(await listUsers('instructor'));
export const listCoAdmins = async (req, res) => res.json(await listUsers('coadmin'));

export const createInstructor = async (req, res) => {
  const { name, email, password, phone, specialization, notes, idProofUrl } = req.body ?? {};
  if (typeof name !== 'string' || !name.trim() || !validEmail(email) || !validPassword(password))
    return res.status(400).json({ message: 'Enter a name, valid email and password of at least 10 characters' });

  const instructor = await User.create({
    name, email, passwordHash: await bcrypt.hash(password, 12), role: 'instructor',
    phone, specialization, notes, idProofUrl,
  });
  res.status(201).json(await User.findById(instructor._id).select(publicFields));
};

export const updateInstructor = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id))
    return res.status(404).json({ message: 'Instructor not found' });
  const instructor = await User.findOne({ _id: req.params.id, role: 'instructor' });
  if (!instructor) return res.status(404).json({ message: 'Instructor not found' });

  const { name, email, password, phone, specialization, notes, idProofUrl, isActive } = req.body ?? {};
  if (name !== undefined) instructor.name = name;
  if (email !== undefined) {
    if (!validEmail(email)) return res.status(400).json({ message: 'Enter a valid email address' });
    instructor.email = email;
  }
  if (password !== undefined) {
    if (!validPassword(password)) return res.status(400).json({ message: 'Password must be at least 10 characters' });
    instructor.passwordHash = await bcrypt.hash(password, 12);
  }
  if (phone !== undefined) instructor.phone = phone;
  if (specialization !== undefined) instructor.specialization = specialization;
  if (notes !== undefined) instructor.notes = notes;
  if (idProofUrl !== undefined) instructor.idProofUrl = idProofUrl;
  if (typeof isActive === 'boolean') instructor.isActive = isActive;
  await instructor.save();
  res.json(await User.findById(instructor._id).select(publicFields));
};

export const createCoAdmin = async (req, res) => {
  const { name, email, password } = req.body ?? {};
  if (typeof name !== 'string' || !name.trim() || !validEmail(email) || !validPassword(password))
    return res.status(400).json({ message: 'Enter a name, valid email and password of at least 10 characters' });

  const coAdmin = await User.create({
    name, email, passwordHash: await bcrypt.hash(password, 12), role: 'coadmin', isActive: true,
  });
  res.status(201).json(await User.findById(coAdmin._id).select(publicFields));
};

export const updateCoAdmin = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id))
    return res.status(404).json({ message: 'Co-Admin not found' });
  const coAdmin = await User.findOne({ _id: req.params.id, role: 'coadmin' });
  if (!coAdmin) return res.status(404).json({ message: 'Co-Admin not found' });

  const { name, email, password, isActive } = req.body ?? {};
  if (name !== undefined) coAdmin.name = name;
  if (email !== undefined) {
    if (!validEmail(email)) return res.status(400).json({ message: 'Enter a valid email address' });
    coAdmin.email = email;
  }
  if (password !== undefined) {
    if (!validPassword(password)) return res.status(400).json({ message: 'Password must be at least 10 characters' });
    coAdmin.passwordHash = await bcrypt.hash(password, 12);
  }
  if (typeof isActive === 'boolean') coAdmin.isActive = isActive;
  await coAdmin.save();
  res.json(await User.findById(coAdmin._id).select(publicFields));
};

export const deleteCoAdmin = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id))
    return res.status(404).json({ message: 'Co-Admin not found' });
  const coAdmin = await User.findOneAndDelete({ _id: req.params.id, role: 'coadmin' });
  if (!coAdmin) return res.status(404).json({ message: 'Co-Admin not found' });
  res.status(204).end();
};
