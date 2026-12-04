import mongoose from 'mongoose';

export const PROPERTY_CATEGORIES = [
  'Beach',
  'Mountains',
  'Villas',
  'Camping',
  'Apartments',
];

const imageSchema = new mongoose.Schema(
  {
    url: {
      type: String,
      required: [true, 'Image URL is required'],
      trim: true,
    },
    publicId: {
      type: String,
      default: '',
    },
  },
  { _id: false }
);

const propertySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Property title is required'],
      trim: true,
      minlength: [4, 'Title must be at least 4 characters'],
      maxlength: [120, 'Title cannot exceed 120 characters'],
    },
    description: {
      type: String,
      required: [true, 'Property description is required'],
      trim: true,
      minlength: [20, 'Description must be at least 20 characters'],
      maxlength: [3000, 'Description cannot exceed 3000 characters'],
    },
    category: {
      type: String,
      required: [true, 'Property category is required'],
      enum: {
        values: PROPERTY_CATEGORIES,
        message: `Category must be one of: ${PROPERTY_CATEGORIES.join(', ')}`,
      },
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true,
    },
    country: {
      type: String,
      required: [true, 'Country is required'],
      trim: true,
    },
    coordinates: {
      lat: { type: Number, min: -90, max: 90, default: 0 },
      lng: { type: Number, min: -180, max: 180, default: 0 },
    },
    pricePerNight: {
      type: Number,
      required: [true, 'Price per night is required'],
      min: [1, 'Price per night must be at least 1'],
    },
    maxGuests: {
      type: Number,
      required: [true, 'Guest capacity is required'],
      min: [1, 'Property must accommodate at least 1 guest'],
      max: [30, 'Guest capacity cannot exceed 30'],
    },
    bedrooms: {
      type: Number,
      required: true,
      min: [1, 'At least 1 bedroom is required'],
    },
    beds: {
      type: Number,
      required: true,
      min: [1, 'At least 1 bed is required'],
    },
    bathrooms: {
      type: Number,
      required: true,
      min: [1, 'At least 1 bathroom is required'],
    },
    amenities: {
      type: [String],
      default: [],
    },
    images: {
      type: [imageSchema],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length >= 1,
        message: 'At least one property image is required',
      },
    },
    host: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Property must belong to a host'],
    },
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    reviewCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    isPopular: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

propertySchema.index({ title: 'text', location: 'text', city: 'text', country: 'text' });
propertySchema.index({ category: 1, pricePerNight: 1 });
propertySchema.index({ host: 1, createdAt: -1 });
propertySchema.index({ rating: -1, pricePerNight: 1 });
propertySchema.index({ maxGuests: 1 });

export const Property = mongoose.model('Property', propertySchema);
