import Booking from '../models/Booking.js';
import Enquiry from '../models/Enquiry.js';
import Stay from '../models/Stay.js';
import Trip from '../models/Trip.js';

const isFuture = (date, today) => date && new Date(date).getTime() >= today.getTime();

const summarizeTrip = (trip, today, bookingStats) => {
  const slots = (trip.slots || [])
    .filter((slot) => isFuture(slot.startDate, today))
    .sort((a, b) => new Date(a.startDate) - new Date(b.startDate));
  const firstSlot = slots[0];
  const dateStatus = firstSlot ? 'fixed' : trip.dateStatus || 'coming_soon';
  const startDate = firstSlot?.startDate || trip.startDate;
  const endDate = firstSlot?.endDate || trip.endDate;
  const hasFutureDate = dateStatus === 'fixed' && isFuture(startDate, today);
  if (!slots.length && dateStatus === 'fixed' && !hasFutureDate) return null;

  const bookedSlots = slots.filter((slot) => (slot.bookedCount || 0) > 0).length;
  const fullSlots = slots.filter((slot) => slot.capacity > 0 && (slot.bookedCount || 0) >= slot.capacity).length;
  const status = slots.length
    ? fullSlots === slots.length ? 'Fully booked' : bookedSlots ? 'Partially booked' : 'Scheduled'
    : dateStatus === 'expected' ? 'Expected' : dateStatus === 'fixed' ? 'Scheduled' : 'Coming Soon';

  return {
    id: trip._id,
    type: 'Trip',
    listingType: 'trip',
    title: trip.title,
    destination: trip.destination?.name || '—',
    status,
    bookingCount: bookingStats?.bookingCount || 0,
    guestCount: bookingStats?.guestCount || 0,
    dateStatus,
    startDate: startDate || null,
    endDate: endDate || null,
    expectedDateLabel: trip.expectedDateLabel || '',
    sortDate: startDate ? new Date(startDate).getTime() : Number.POSITIVE_INFINITY,
  };
};

const summarizeStay = (stay, today, bookingStats) => {
  const slots = (stay.slots || [])
    .filter((slot) => isFuture(slot.startDate, today))
    .sort((a, b) => new Date(a.startDate) - new Date(b.startDate));
  const firstSlot = slots[0];
  return {
    id: stay._id,
    type: 'Stay',
    listingType: 'stay',
    title: stay.name,
    destination: stay.destination?.name || '—',
    status: !stay.isPublished ? 'Draft' : firstSlot ? 'Scheduled' : 'Published',
    bookingCount: bookingStats?.bookingCount || 0,
    guestCount: bookingStats?.guestCount || 0,
    dateStatus: firstSlot ? 'fixed' : 'coming_soon',
    startDate: firstSlot?.startDate || null,
    endDate: firstSlot?.endDate || null,
    expectedDateLabel: '',
    sortDate: firstSlot ? new Date(firstSlot.startDate).getTime() : Number.POSITIVE_INFINITY,
  };
};

export const getAdminOverview = async (req, res) => {
  const [totalEnquiries, unreadEnquiries, confirmedReservations, trips, stays, bookingTotals] = await Promise.all([
    Enquiry.countDocuments(),
    Enquiry.countDocuments({ isRead: { $ne: true } }),
    Booking.countDocuments({ bookingType: 'reservation_1_3', bookingStatus: 'confirmed' }),
    Trip.find({ isPublished: true })
      .select('title destination slots dateStatus startDate endDate expectedDateLabel')
      .populate('destination', 'name')
      .lean(),
    Stay.find()
      .select('name destination slots isPublished')
      .populate('destination', 'name')
      .lean(),
    Booking.aggregate([
      { $match: { bookingStatus: { $ne: 'cancelled' } } },
      {
        $group: {
          _id: { listingType: '$listingType', listingId: '$listingId' },
          bookingCount: { $sum: 1 },
          guestCount: { $sum: '$guests' },
        },
      },
    ]),
  ]);

  const bookingsByListing = new Map(bookingTotals.map((entry) => [
    `${entry._id.listingType}:${entry._id.listingId}`,
    entry,
  ]));
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tripItems = trips
    .map((trip) => summarizeTrip(
      trip, today, bookingsByListing.get(`trip:${trip._id}`),
    ))
    .filter(Boolean)
    .sort((a, b) => a.sortDate - b.sortDate || a.title.localeCompare(b.title));
  const stayItems = stays.map((stay) => summarizeStay(
      stay, today, bookingsByListing.get(`stay:${stay._id}`),
    ));
  const allUpcomingItems = [...tripItems, ...stayItems]
    .sort((a, b) => a.sortDate - b.sortDate || a.title.localeCompare(b.title));
  const upcomingItems = allUpcomingItems.slice(0, 12)
    .map(({ sortDate, ...item }) => item);

  res.json({
    stats: {
      totalEnquiries,
      unreadEnquiries,
      upcomingTrips: tripItems.length,
      uploadedStays: stayItems.length,
      confirmedReservations,
    },
    upcomingItems,
  });
};
