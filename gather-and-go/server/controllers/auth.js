import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import Admin from '../models/Admin.js';
import User from '../models/User.js';

export const login = async (req, res) => {
  const { email, password } = req.body ?? {};
  if (typeof email !== 'string' || typeof password !== 'string')
    return res.status(400).json({ message: 'Email and password are required' });

  const normalizedEmail = email.toLowerCase().trim();
  let user = await User.findOne({ email: normalizedEmail });
  if (!user) {
    const legacyAdmin = await Admin.findOne({ email: normalizedEmail });
    if (legacyAdmin && await bcrypt.compare(password, legacyAdmin.passwordHash)) {
      user = await User.findOneAndUpdate(
        { email: normalizedEmail },
        { $setOnInsert: {
          name: 'Super Admin',
          email: normalizedEmail,
          passwordHash: legacyAdmin.passwordHash,
          role: 'admin',
          isActive: true,
        } },
        { new: true, upsert: true, runValidators: true },
      );
    }
  }

  if (!user || !user.isActive || !(await bcrypt.compare(password, user.passwordHash)))
    return res.status(401).json({ message: 'Wrong email or password' });

  const token = jwt.sign({ sub: user.id }, process.env.JWT_SECRET, { expiresIn: '8h' });
  res.json({
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
  });
};
