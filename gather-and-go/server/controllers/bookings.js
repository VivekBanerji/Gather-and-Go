import mongoose from 'mongoose';
import Booking from '../models/Booking.js';
import PaymentSettings from '../models/PaymentSettings.js';
import Stay from '../models/Stay.js';
import Trip from '../models/Trip.js';

const listingModels = {
  trip: { model: Trip, name: 'Trip' },
  stay: { model: Stay, name: 'Stay' },
};

const isPrivateProofUrl = (url) =>
  typeof url === 'string' && /^\/private-files\/id-proofs_[\da-f-]+\.(jpg|png|webp|pdf)$/i.test(url);

const touristInput = (tourist, includeIdProof) => ({
  name: tourist?.name,
  phone: tourist?.phone,
  email: tourist?.email,
  age: tourist?.age,
  gender: tourist?.gender,
  emergencyContact: tourist?.emergencyContact,
  emergencyNotes: tourist?.emergencyNotes,
  ...(includeIdProof && isPrivateProofUrl(tourist?.idProofUrl) ? { idProofUrl: tourist.idProofUrl } : {}),
});

const getListing = async (type, id) => {
  const entry = listingModels[type];
  if (!entry || !mongoose.isValidObjectId(id)) return null;
  const listing = await entry.model.findById(id);
  return listing ? { ...entry, listing } : null;
};

const reserveSlot = async ({ model, listing, slotId, guests }) => {
  const slot = listing.slots.id(slotId);
  if (!slot) return { error: 'Selected slot was not found' };
  if (new Date(slot.startDate) < new Date()) return { error: 'Selected slot has already started' };
  if (guests > slot.capacity) return { error: 'Guest count exceeds this slot’s capacity' };

  const updated = await model.findOneAndUpdate({
    _id: listing._id,
    slots: { $elemMatch: {
      _id: slotId,
      $or: [
        { bookedCount: { $lte: slot.capacity - guests } },
        { bookedCount: { $exists: false } },
      ],
    } },
  }, { $inc: { 'slots.$.bookedCount': guests } }, { new: true });

  return updated ? { listing: updated } : { error: 'This slot no longer has enough space' };
};

const releaseSlot = async ({ model, listingId, slotId, guests }) => {
  const result = await model.updateOne({
    _id: listingId,
    slots: { $elemMatch: { _id: slotId, bookedCount: { $gte: guests } } },
  }, { $inc: { 'slots.$.bookedCount': -guests } });
  if (result.modifiedCount !== 1) throw new Error('Could not release the reserved slot capacity');
};

const bookingInput = (body, addedBy, createdBy) => ({
  listingType: body.listingType,
  listingModel: listingModels[body.listingType]?.name,
  listingId: body.listingId,
  slotId: body.slotId || undefined,
  customerName: body.customerName,
  email: body.email,
  phone: body.phone,
  guests: body.guests,
  bookingType: body.bookingType,
  paymentMethod: body.paymentMethod || 'offline',
  totalAmount: body.totalAmount,
  paidAmount: 0,
  addedBy,
  createdBy,
  tourists: Array.isArray(body.tourists) ? body.tourists.map((tourist) => touristInput(tourist, addedBy === 'admin')) : [{
    name: body.customerName,
    phone: body.phone,
    email: body.email,
  }],
});

const createBooking = async (req, res, addedBy) => {
  const body = req.body ?? {};
  const guestCount = Number(body.guests);
  if (!['trip', 'stay'].includes(body.listingType) ||
      typeof body.customerName !== 'string' || !body.customerName.trim() ||
      typeof body.email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email) ||
      typeof body.phone !== 'string' || !body.phone.trim() ||
      !Number.isInteger(guestCount) || guestCount < 1 || guestCount > 50 ||
      !['full', 'reservation_1_3'].includes(body.bookingType) ||
      (body.paymentMethod != null && !['qr', 'offline'].includes(body.paymentMethod))) {
    return res.status(400).json({ message: 'Enter valid booking and contact details' });
  }

  if (body.paymentMethod === 'qr' && addedBy === 'public') {
    const settings = await PaymentSettings.findById('payment').lean();
    if (!settings?.qrImage && !settings?.paymentPhone)
      return res.status(400).json({ message: 'QR / phone payment is not configured yet' });
  }

  const entry = await getListing(body.listingType, body.listingId);
  if (!entry?.listing || (addedBy === 'public' && !entry.listing.isPublished))
    return res.status(404).json({ message: 'This trip or stay is unavailable' });
  if (!Number.isFinite(entry.listing.price) || entry.listing.price <= 0)
    return res.status(400).json({ message: 'This trip or stay is not accepting bookings yet' });

  let slotId;
  if (body.slotId) {
    const reserved = await reserveSlot({
      model: entry.model,
      listing: entry.listing,
      slotId: body.slotId,
      guests: guestCount,
    });
    if (reserved.error) return res.status(409).json({ message: reserved.error });
    slotId = body.slotId;
  }

  const input = bookingInput({
    ...body,
    guests: guestCount,
    totalAmount: Math.round(entry.listing.price * guestCount * 100) / 100,
    slotId,
  }, addedBy, addedBy === 'admin' ? req.user.id : undefined);

  try {
    const booking = await Booking.create(input);
    return res.status(201).json({
      message: 'Booking request received. Our team will verify and confirm your payment.',
      booking: {
        id: booking.id,
        totalAmount: booking.totalAmount,
        depositAmount: booking.depositAmount,
        balanceAmount: booking.balanceAmount,
        paymentStatus: booking.paymentStatus,
        paymentMethod: booking.paymentMethod,
      },
    });
  } catch (error) {
    if (slotId) await releaseSlot({
      model: entry.model, listingId: entry.listing._id, slotId, guests: guestCount,
    });
    throw error;
  }
};

export const createPublicBooking = (req, res) => createBooking(req, res, 'public');
export const createAdminBooking = (req, res) => createBooking(req, res, 'admin');

const listBookingsWithFilter = async (req, res, defaults = {}) => {
  const filter = {};
  const { listingType, listingId, paymentStatus, bookingType, slotId, bookingStatus, q } = {
    ...req.query,
    ...defaults,
  };
  if (['trip', 'stay'].includes(listingType)) filter.listingType = listingType;
  if (listingId && mongoose.isValidObjectId(listingId)) filter.listingId = listingId;
  if (['pending', 'partial', 'paid'].includes(paymentStatus)) filter.paymentStatus = paymentStatus;
  if (['full', 'reservation_1_3'].includes(bookingType)) filter.bookingType = bookingType;
  if (['pending', 'confirmed', 'cancelled'].includes(bookingStatus)) filter.bookingStatus = bookingStatus;
  if (slotId && mongoose.isValidObjectId(slotId)) filter.slotId = slotId;
  if (typeof q === 'string' && q.trim()) {
    const pattern = new RegExp(q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ customerName: pattern }, { email: pattern }, { phone: pattern }];
  }

  const bookings = await Booking.find(filter).populate('listingId').sort('-createdAt').lean();
  res.json(bookings);
};

export const listBookings = (req, res) => listBookingsWithFilter(req, res);
export const listReservations = (req, res) =>
  listBookingsWithFilter(req, res, { bookingType: 'reservation_1_3' });

export const updatePayment = async (req, res) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) return res.status(404).json({ message: 'Booking not found' });
  if (booking.bookingStatus === 'cancelled')
    return res.status(409).json({ message: 'Cancelled bookings cannot receive payment updates' });
  const { action } = req.body ?? {};

  if (action === 'confirm_deposit' && booking.bookingType === 'reservation_1_3')
    booking.paidAmount = Math.max(booking.paidAmount, booking.depositAmount);
  else if (action === 'mark_balance_paid' || action === 'confirm_full')
    booking.paidAmount = booking.totalAmount;
  else return res.status(400).json({ message: 'Choose a valid payment action for this booking' });

  if (booking.bookingStatus === 'pending') booking.bookingStatus = 'confirmed';
  await booking.save();
  res.json(booking);
};

export const updateBookingStatus = async (req, res) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) return res.status(404).json({ message: 'Booking not found' });
  const { status } = req.body ?? {};
  if (!['pending', 'confirmed', 'cancelled'].includes(status))
    return res.status(400).json({ message: 'Choose a valid booking status' });
  if (booking.bookingStatus === status) return res.json(booking);

  const entry = listingModels[booking.listingType];
  const restoringCancelledSlot = booking.bookingStatus === 'cancelled' && status !== 'cancelled' && booking.slotId;
  if (restoringCancelledSlot) {
    const listing = await entry.model.findById(booking.listingId);
    if (!listing) return res.status(404).json({ message: 'Trip or stay not found' });
    const result = await reserveSlot({
      model: entry.model,
      listing,
      slotId: booking.slotId,
      guests: booking.guests,
    });
    if (result.error) return res.status(409).json({ message: result.error });
  }

  booking.bookingStatus = status;
  try {
    await booking.save();
  } catch (error) {
    if (restoringCancelledSlot) await releaseSlot({
      model: entry.model, listingId: booking.listingId, slotId: booking.slotId, guests: booking.guests,
    });
    throw error;
  }
  if (status === 'cancelled' && booking.slotId) {
    await releaseSlot({
      model: entry.model, listingId: booking.listingId, slotId: booking.slotId, guests: booking.guests,
    });
  }
  res.json(booking);
};

export const updateBookingSlot = async (req, res) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) return res.status(404).json({ message: 'Booking not found' });
  if (booking.bookingStatus === 'cancelled')
    return res.status(409).json({ message: 'Cancelled bookings cannot be assigned a slot' });

  const nextSlotId = req.body?.slotId || undefined;
  if (String(nextSlotId || '') === String(booking.slotId || '')) return res.json(booking);

  const entry = listingModels[booking.listingType];
  const listing = await entry.model.findById(booking.listingId);
  if (!listing) return res.status(404).json({ message: 'Trip or stay not found' });

  if (nextSlotId) {
    const reserved = await reserveSlot({
      model: entry.model, listing, slotId: nextSlotId, guests: booking.guests,
    });
    if (reserved.error) return res.status(409).json({ message: reserved.error });
  }

  const previousSlotId = booking.slotId;
  booking.slotId = nextSlotId;
  try {
    await booking.save();
  } catch (error) {
    if (nextSlotId) await releaseSlot({
      model: entry.model, listingId: listing._id, slotId: nextSlotId, guests: booking.guests,
    });
    throw error;
  }
  if (previousSlotId) await releaseSlot({
    model: entry.model, listingId: listing._id, slotId: previousSlotId, guests: booking.guests,
  });
  res.json(booking);
};

export const updateTourists = async (req, res) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) return res.status(404).json({ message: 'Booking not found' });
  if (!Array.isArray(req.body?.tourists))
    return res.status(400).json({ message: 'Tourists must be provided as a list' });
  if (req.body.tourists.length > booking.guests)
    return res.status(400).json({ message: 'Tourist list cannot exceed the number of guests' });
  if (req.body.tourists.some((tourist) => tourist?.idProofUrl && !isPrivateProofUrl(tourist.idProofUrl)))
    return res.status(400).json({ message: 'ID proofs must use the private upload flow' });

  booking.tourists = req.body.tourists.map((tourist) => touristInput(tourist, true));
  await booking.save();
  res.json(booking);
};

export const getInstructorAssignments = async (req, res) => {
  const instructorId = req.user.id;
  const [trips, stays] = await Promise.all([
    Trip.find({ 'slots.assignedInstructor': instructorId }).select('title summary itinerary slots destination').populate('destination', 'name'),
    Stay.find({ 'slots.assignedInstructor': instructorId }).select('name summary description kind slots destination').populate('destination', 'name'),
  ]);
  const assignments = [];

  for (const [type, listings] of [['trip', trips], ['stay', stays]]) {
    for (const listing of listings) {
      const slots = listing.slots.filter((slot) => String(slot.assignedInstructor) === instructorId);
      for (const slot of slots) {
        const bookings = await Booking.find({
          listingType: type,
          listingId: listing._id,
          slotId: slot._id,
          bookingStatus: { $ne: 'cancelled' },
        }).select('customerName email phone guests tourists');
        assignments.push({
          type,
          title: listing.title || listing.name,
          summary: listing.summary,
          description: listing.description,
          destination: listing.destination?.name,
          kind: type === 'stay' ? listing.kind : undefined,
          itinerary: type === 'trip' ? listing.itinerary : [],
          slot: { id: slot.id, slotName: slot.slotName, startDate: slot.startDate, endDate: slot.endDate },
          bookings: bookings.map((booking) => ({
            customerName: booking.customerName,
            email: booking.email,
            phone: booking.phone,
            guests: booking.guests,
            tourists: booking.tourists.map((tourist) => ({
              name: tourist.name,
              phone: tourist.phone,
              age: tourist.age,
              emergencyContact: tourist.emergencyContact,
              emergencyNotes: tourist.emergencyNotes,
            })),
          })),
        });
      }
    }
  }
  res.json(assignments);
};
