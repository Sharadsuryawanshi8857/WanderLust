import { Booking, Property } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { calculateBookingPricing } from '../utils/bookingPricing.js';

export const getPropertyAvailability = asyncHandler(async (req, res) => {
  const { propertyId } = req.params;
  const { checkIn, checkOut } = req.query;

  const property = await Property.findById(propertyId).select('pricePerNight maxGuests');
  if (!property) {
    throw new ApiError(404, 'Property not found');
  }

  const bookedRanges = await Booking.find({
    property: propertyId,
    status: { $in: ['pending', 'confirmed'] },
    checkOut: { $gt: new Date() },
  })
    .select('checkIn checkOut status')
    .sort({ checkIn: 1 })
    .lean();

  let selectionCheck = null;
  if (checkIn && checkOut) {
    const pricing = calculateBookingPricing({
      pricePerNight: property.pricePerNight,
      checkIn,
      checkOut,
    });
    const hasOverlap = await Booking.hasOverlappingBooking(
      propertyId,
      pricing.checkInDate,
      pricing.checkOutDate
    );
    selectionCheck = {
      available: !hasOverlap,
      ...pricing,
    };
  }

  sendSuccess(res, {
    message: 'Availability fetched successfully',
    data: {
      bookedRanges,
      selection: selectionCheck,
    },
  });
});

export const createBooking = asyncHandler(async (req, res) => {
  const { propertyId, checkIn, checkOut, guests } = req.body;

  const property = await Property.findById(propertyId);
  if (!property) {
    throw new ApiError(404, 'Property not found');
  }

  if (property.host.toString() === req.user._id.toString()) {
    throw new ApiError(400, 'Hosts cannot book their own property.');
  }

  const guestCount = Number(guests);
  if (guestCount > property.maxGuests) {
    throw new ApiError(
      400,
      `This property accommodates at most ${property.maxGuests} guests.`
    );
  }

  const pricing = calculateBookingPricing({
    pricePerNight: property.pricePerNight,
    checkIn,
    checkOut,
  });

  const overlaps = await Booking.hasOverlappingBooking(
    property._id,
    pricing.checkInDate,
    pricing.checkOutDate
  );

  if (overlaps) {
    throw new ApiError(
      409,
      'Selected dates overlap with an existing confirmed reservation.'
    );
  }

  const booking = await Booking.create({
    property: property._id,
    user: req.user._id,
    checkIn: pricing.checkInDate,
    checkOut: pricing.checkOutDate,
    guests: guestCount,
    nightlyRate: pricing.nightlyRate,
    nights: pricing.nights,
    cleaningFee: pricing.cleaningFee,
    serviceFee: pricing.serviceFee,
    totalPrice: pricing.totalPrice,
    status: req.body.awaitingPayment ? 'pending' : 'confirmed',
    paymentStatus: 'unpaid',
  });

  await booking.populate([
    { path: 'property', select: 'title location category images pricePerNight' },
    { path: 'user', select: 'name email' },
  ]);

  sendSuccess(res, {
    statusCode: 201,
    message: 'Reservation confirmed',
    data: { booking },
  });
});

export const getMyBookings = asyncHandler(async (req, res) => {
  const bookings = await Booking.find({ user: req.user._id })
    .populate('property', 'title location category images pricePerNight')
    .populate('user', 'name email')
    .sort({ createdAt: -1 });

  sendSuccess(res, {
    message: 'User bookings fetched successfully',
    data: { bookings },
  });
});

export const getHostBookings = asyncHandler(async (req, res) => {
  const hostProperties = await Property.find({ host: req.user._id }).select('_id');
  const propertyIds = hostProperties.map((p) => p._id);

  const bookings = await Booking.find({ property: { $in: propertyIds } })
    .populate('property', 'title location category images pricePerNight')
    .populate('user', 'name email')
    .sort({ createdAt: -1 });

  sendSuccess(res, {
    message: 'Host bookings fetched successfully',
    data: { bookings },
  });
});

export const cancelBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id).populate(
    'property',
    'title location category images pricePerNight host'
  );

  if (!booking) {
    throw new ApiError(404, 'Booking not found');
  }

  const isBookingGuest = booking.user.toString() === req.user._id.toString();
  const isPropertyHost =
    booking.property?.host?.toString() === req.user._id.toString();

  if (!isBookingGuest && !isPropertyHost) {
    throw new ApiError(403, 'You are not allowed to cancel this booking.');
  }

  if (booking.status === 'cancelled' || booking.status === 'completed') {
    throw new ApiError(400, `Cannot cancel a ${booking.status} booking.`);
  }

  const now = new Date();
  if (isBookingGuest && booking.checkIn <= now) {
    throw new ApiError(
      400,
      'Bookings cannot be cancelled after the check-in date has started.'
    );
  }

  booking.status = 'cancelled';
  if (booking.paymentStatus === 'paid') {
    booking.paymentStatus = 'refunded';
  }
  await booking.save();

  await booking.populate('user', 'name email');

  sendSuccess(res, {
    message: 'Booking cancelled successfully',
    data: { booking },
  });
});

export const updateHostBookingStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const booking = await Booking.findById(req.params.id).populate(
    'property',
    'title location category images pricePerNight host'
  );

  if (!booking) {
    throw new ApiError(404, 'Booking not found');
  }

  if (booking.property?.host?.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'Only the property host can update this booking.');
  }

  if (booking.status === 'cancelled' || booking.status === 'completed') {
    throw new ApiError(400, `Booking is already ${booking.status}.`);
  }

  if (status === 'confirmed' && booking.status === 'pending') {
    const overlaps = await Booking.hasOverlappingBooking(
      booking.property._id,
      booking.checkIn,
      booking.checkOut,
      booking._id
    );
    if (overlaps) {
      throw new ApiError(
        409,
        'Cannot confirm: dates now overlap with another reservation.'
      );
    }
  }

  booking.status = status;
  if (status === 'cancelled' && booking.paymentStatus === 'paid') {
    booking.paymentStatus = 'refunded';
  }
  await booking.save();

  await booking.populate('user', 'name email');

  sendSuccess(res, {
    message: `Booking marked as ${status}`,
    data: { booking },
  });
});
