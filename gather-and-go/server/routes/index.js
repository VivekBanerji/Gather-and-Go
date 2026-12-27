import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { allowRoles, requireAuth, optionalAuth } from '../middleware/auth.js';
import { crud } from '../controllers/crud.js';
import { login } from '../controllers/auth.js';
import * as enquiries from '../controllers/enquiries.js';
import { presign, presignIdProof, viewIdProof } from '../controllers/uploads.js';
import { getAboutPage, updateAboutPage } from '../controllers/aboutPage.js';
import * as bookings from '../controllers/bookings.js';
import * as listings from '../controllers/listings.js';
import * as users from '../controllers/users.js';
import Destination from '../models/Destination.js';
import Experience from '../models/Experience.js';
import Trip from '../models/Trip.js';
import Stay from '../models/Stay.js';

const limit = (max) => rateLimit({ windowMs: 15 * 60 * 1000, limit: max });

const resource = (Model, populate, writeRoles = ['admin']) => {
  const c = crud(Model, populate);
  return Router()
    .get('/', optionalAuth, c.list)
    .get('/:slug', optionalAuth, c.getBySlug)
    .post('/', allowRoles(...writeRoles), c.create)
    .put('/:id', allowRoles(...writeRoles), c.update)
    .delete('/:id', allowRoles(...writeRoles), c.remove);
};

const api = Router();
api.post('/auth/login', limit(10), login);
api.get('/auth/me', requireAuth, (req, res) => res.json(req.user));
api.get('/content/about', getAboutPage);
api.put('/content/about', allowRoles('admin'), updateAboutPage);
api.use('/destinations', resource(Destination));
api.use('/experiences', resource(Experience));
api.use('/trips', resource(Trip, 'destination'));
api.use('/stays', resource(Stay, 'destination'));
api.get('/listings/slots', allowRoles('admin', 'coadmin'), listings.listManagedListings);
api.put('/listings/:listingType/:id/slots', allowRoles('admin', 'coadmin'), listings.updateListingSlots);
api.post('/enquiries', limit(5), enquiries.submit);
api.get('/enquiries', allowRoles('admin', 'coadmin'), enquiries.list);
api.put('/enquiries/:id', allowRoles('admin', 'coadmin'), enquiries.setStatus);
api.post('/bookings', limit(5), bookings.createPublicBooking);
api.post('/bookings/admin', allowRoles('admin', 'coadmin'), bookings.createAdminBooking);
api.get('/bookings/reservations', allowRoles('admin', 'coadmin'), bookings.listReservations);
api.get('/bookings', allowRoles('admin', 'coadmin'), bookings.listBookings);
api.put('/bookings/:id/payment', allowRoles('admin', 'coadmin'), bookings.updatePayment);
api.put('/bookings/:id/status', allowRoles('admin', 'coadmin'), bookings.updateBookingStatus);
api.put('/bookings/:id/slot', allowRoles('admin', 'coadmin'), bookings.updateBookingSlot);
api.put('/bookings/:id/tourists', allowRoles('admin', 'coadmin'), bookings.updateTourists);
api.get('/staff/instructors', allowRoles('admin', 'coadmin'), users.listInstructors);
api.post('/staff/instructors', allowRoles('admin', 'coadmin'), users.createInstructor);
api.put('/staff/instructors/:id', allowRoles('admin', 'coadmin'), users.updateInstructor);
api.get('/staff/coadmins', allowRoles('admin'), users.listCoAdmins);
api.post('/staff/coadmins', allowRoles('admin'), users.createCoAdmin);
api.put('/staff/coadmins/:id', allowRoles('admin'), users.updateCoAdmin);
api.delete('/staff/coadmins/:id', allowRoles('admin'), users.deleteCoAdmin);
api.get('/instructor/assignments', allowRoles('instructor'), bookings.getInstructorAssignments);
api.post('/uploads/presign', allowRoles('admin', 'coadmin'), presign);
api.post('/uploads/id-proof', allowRoles('admin', 'coadmin'), presignIdProof);
api.get('/private-files/:key', allowRoles('admin', 'coadmin'), viewIdProof);

export default api;
