import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import Admin from '../models/Admin.js';

export const login = async (req, res) => {
  const { email, password } = req.body ?? {};
  if (typeof email !== 'string' || typeof password !== 'string')
    return res.status(400).json({ message: 'Email and password are required' });
  const admin = await Admin.findOne({ email: email.toLowerCase().trim() });
  if (!admin || !(await bcrypt.compare(password, admin.passwordHash)))
    return res.status(401).json({ message: 'Wrong email or password' });
  const token = jwt.sign({ id: admin.id }, process.env.JWT_SECRET, { expiresIn: '8h' });
  res.json({ token });
};
