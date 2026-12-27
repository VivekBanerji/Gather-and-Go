import jwt from 'jsonwebtoken';

const read = (req) => {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) return null;
  try {
    return jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
  } catch {
    return null;
  }
};

export const requireAuth = (req, res, next) => {
  req.admin = read(req);
  if (!req.admin) return res.status(401).json({ message: 'Please log in' });
  next();
};

export const optionalAuth = (req, res, next) => {
  req.admin = read(req);
  next();
};
