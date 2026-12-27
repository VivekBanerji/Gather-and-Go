import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const read = (req) => {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) return null;
  try {
    return jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
  } catch {
    return null;
  }
};

const publicUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
});

export const verifyToken = async (req, res, next) => {
  const payload = read(req);
  if (!payload?.sub) return res.status(401).json({ message: 'Please log in' });

  try {
    const user = await User.findById(payload.sub).select('_id name email role isActive');
    if (!user?.isActive) return res.status(401).json({ message: 'Please log in' });
    req.user = publicUser(user);
    req.admin = req.user;
    next();
  } catch (error) {
    next(error);
  }
};

export const allowRoles = (...roles) => [
  verifyToken,
  (req, res, next) => {
    if (!roles.includes(req.user.role))
      return res.status(403).json({ message: 'You do not have permission to do this' });
    next();
  },
];

export const requireAuth = verifyToken;

export const optionalAuth = async (req, res, next) => {
  const payload = read(req);
  if (!payload?.sub) return next();

  try {
    const user = await User.findById(payload.sub).select('_id name email role isActive');
    if (user?.isActive) {
      req.user = publicUser(user);
      req.admin = req.user;
    }
    next();
  } catch (error) {
    next(error);
  }
};
