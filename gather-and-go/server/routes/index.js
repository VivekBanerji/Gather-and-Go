import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { requireAuth, optionalAuth } from '../middleware/auth.js';
import { crud } from '../controllers/crud.js';
import { login } from '../controllers/auth.js';
import * as enquiries from '../controllers/enquiries.js';
import { presign } from '../controllers/uploads.js';
import { getAboutPage, updateAboutPage } from '../controllers/aboutPage.js';
import Destination from '../models/Destination.js';
import Experience from '../models/Experience.js';
import Trip from '../models/Trip.js';
import Stay from '../models/Stay.js';

const limit = (max) => rateLimit({ windowMs: 15 * 60 * 1000, limit: max });

const resource = (Model, populate) => {
  const c = crud(Model, populate);
  return Router()
    .get('/', optionalAuth, c.list)
    .get('/:slug', optionalAuth, c.getBySlug)
    .post('/', requireAuth, c.create)
    .put('/:id', requireAuth, c.update)
    .delete('/:id', requireAuth, c.remove);
};

const api = Router();
api.post('/auth/login', limit(10), login);
api.get('/content/about', getAboutPage);
api.put('/content/about', requireAuth, updateAboutPage);
api.use('/destinations', resource(Destination));
api.use('/experiences', resource(Experience));
api.use('/trips', resource(Trip, 'destination'));
api.use('/stays', resource(Stay, 'destination'));
api.post('/enquiries', limit(5), enquiries.submit);
api.get('/enquiries', requireAuth, enquiries.list);
api.put('/enquiries/:id', requireAuth, enquiries.setStatus);
api.post('/uploads/presign', requireAuth, presign);

export default api;
