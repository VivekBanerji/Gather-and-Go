import mongoose from 'mongoose';
import Stay from '../models/Stay.js';
import Trip from '../models/Trip.js';
import User from '../models/User.js';

const listingModels = { trip: Trip, stay: Stay };

export const listManagedListings = async (req, res) => {
  const [trips, stays] = await Promise.all([
    Trip.find().select('title summary slots').populate('slots.assignedInstructor', 'name').lean(),
    Stay.find().select('name summary slots').populate('slots.assignedInstructor', 'name').lean(),
  ]);
  res.json([
    ...trips.map((listing) => ({ ...listing, type: 'trip', title: listing.title })),
    ...stays.map((listing) => ({ ...listing, type: 'stay', title: listing.name })),
  ]);
};

export const updateListingSlots = async (req, res) => {
  const Model = listingModels[req.params.listingType];
  if (!Model || !mongoose.isValidObjectId(req.params.id))
    return res.status(404).json({ message: 'Trip or stay not found' });
  if (!Array.isArray(req.body?.slots))
    return res.status(400).json({ message: 'Slots must be provided as a list' });

  const listing = await Model.findById(req.params.id);
  if (!listing) return res.status(404).json({ message: 'Trip or stay not found' });

  const nextSlots = [];
  const keptIds = new Set();
  for (const input of req.body.slots) {
    let slot;
    if (input._id) {
      if (!mongoose.isValidObjectId(input._id) || keptIds.has(String(input._id)))
        return res.status(400).json({ message: 'Slot ID is invalid or duplicated' });
      slot = listing.slots.id(input._id);
      if (!slot) return res.status(400).json({ message: 'Slot does not belong to this trip or stay' });
      keptIds.add(String(input._id));
      if (Number(input.capacity) < slot.bookedCount)
        return res.status(409).json({ message: 'Capacity cannot be lower than the number of registered guests' });
    } else {
      slot = {};
    }

    const { slotName, startDate, endDate, capacity, assignedInstructor } = input;
    slot.slotName = slotName;
    slot.startDate = startDate;
    slot.endDate = endDate;
    slot.capacity = capacity;
    if (assignedInstructor !== undefined) {
      if (!assignedInstructor) slot.assignedInstructor = undefined;
      else {
        const currentInstructor = String(slot.assignedInstructor?._id || slot.assignedInstructor || '');
        const instructorFilter = { _id: assignedInstructor, role: 'instructor' };
        if (currentInstructor !== String(assignedInstructor)) instructorFilter.isActive = true;
        const instructor = await User.findOne(instructorFilter).select('_id');
        if (!instructor) return res.status(400).json({ message: 'Choose an active instructor' });
        slot.assignedInstructor = instructor._id;
      }
    }
    nextSlots.push(slot);
  }

  const removingBookedSlot = listing.slots.some((slot) =>
    slot.bookedCount > 0 && !keptIds.has(String(slot._id)));
  if (removingBookedSlot)
    return res.status(409).json({ message: 'A slot with registered guests cannot be removed' });

  listing.slots = nextSlots;
  await listing.save();
  res.json(listing);
};
