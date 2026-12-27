import 'dotenv/config';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import Admin from '../models/Admin.js';
import User from '../models/User.js';
import Destination from '../models/Destination.js';
import Experience from '../models/Experience.js';
import { slugify } from './slugify.js';

const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
if (!ADMIN_EMAIL || !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 10)
  throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD (10+ characters) in .env');

await connectDB();
const adminEmail = ADMIN_EMAIL.toLowerCase();
const existingUser = await User.findOne({ email: adminEmail }).select('role');
if (existingUser && existingUser.role !== 'admin')
  throw new Error('ADMIN_EMAIL already belongs to a non-admin user; choose the intended Super Admin email');

await Admin.updateOne(
  { email: adminEmail },
  { passwordHash: await bcrypt.hash(ADMIN_PASSWORD, 12) },
  { upsert: true });
await User.updateOne(
  { email: adminEmail },
  {
    name: process.env.ADMIN_NAME?.trim() || 'Super Admin',
    passwordHash: await bcrypt.hash(ADMIN_PASSWORD, 12),
    role: 'admin',
    isActive: true,
  },
  { upsert: true, runValidators: true });

const add = (Model, key, names) => Promise.all(names.map((n) =>
  Model.updateOne({ slug: slugify(n) },
    { $setOnInsert: { [key]: n, isPublished: true } }, { upsert: true })));

await add(Destination, 'name', ['Munnar', 'Kolukkumalai', 'Vattavada']);
await add(Experience, 'title', ['Sunrise & Mountain Trails', 'Together in the Tea Hills',
  'The Slower Weekend', 'A Little Closer to Nature']);

console.log('Admin and starter content ready');
await mongoose.disconnect();
