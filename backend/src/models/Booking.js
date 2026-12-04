import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema(
  {
    property: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Property',
      required: [true, 'Booking must reference a property'],
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Booking must belong to a guest'],
    },
    checkIn: {
      type: Date,
      required: [true, 'Check-in date is required'],
    },
    checkOut: {
      type: Date,
      required: [true, 'Check-out date is required'],
      validate: {
        validator(value) {
          return this.checkIn && value > this.checkIn;
        },
        message: 'Check-out date must be after check-in date',
      },
    },
    guests: {
      type: Number,
      required: [true, 'Number of guests is required'],
      min: [1, 'At least 1 guest is required'],
    },
    nightlyRate: {
      type: Number,
      required: true,
      min: [1, 'Nightly rate must be positive'],
    },
    nights: {
      type: Number,
      required: true,
      min: [1, 'Stay must be at least 1 night'],
    },
    cleaningFee: {
      type: Number,
      default: 35,
      min: 0,
    },
    serviceFee: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalPrice: {
      type: Number,
      required: true,
      min: [1, 'Total price must be positive'],
    },
    status: {
      type: String,
      enum: {
        values: ['pending', 'confirmed', 'completed', 'cancelled'],
        message: 'Invalid booking status',
      },
      default: 'confirmed',
    },
    paymentStatus: {
      type: String,
      enum: ['unpaid', 'paid', 'refunded'],
      default: 'unpaid',
    },
    paymentIntentId: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

// Supports fast overlapping reservation lookups per property
bookingSchema.index({ property: 1, status: 1, checkIn: 1, checkOut: 1 });
bookingSchema.index({ user: 1, createdAt: -1 });

/**
 * Checks whether any non-cancelled booking overlaps [checkIn, checkOut).
 */
bookingSchema.statics.hasOverlappingBooking = async function hasOverlappingBooking(
  propertyId,
  checkIn,
  checkOut,
  excludeBookingId = null
) {
  const query = {
    property: propertyId,
    status: { $in: ['pending', 'confirmed'] },
    checkIn: { $lt: new Date(checkOut) },
    checkOut: { $gt: new Date(checkIn) },
  };
  if (excludeBookingId) {
    query._id = { $ne: excludeBookingId };
  }
  const existing = await this.findOne(query).select('_id').lean();
  return Boolean(existing);
};

export const Booking = mongoose.model('Booking', bookingSchema);
