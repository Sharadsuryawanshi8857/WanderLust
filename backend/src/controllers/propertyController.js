import { Booking, Property, Wishlist } from '../models/index.js';
import {
  deleteFromCloudinary,
  uploadBufferToCloudinary,
} from '../config/cloudinary.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

function escapeRegex(value = '') {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function parseArrayField(value) {
  if (!value) return [];
  if (Array.isArray(value)) return value.map((v) => String(v).trim()).filter(Boolean);
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        return Array.isArray(parsed)
          ? parsed.map((v) => String(v).trim()).filter(Boolean)
          : [];
      } catch {
        // Fall through to newline/comma split
      }
    }
    return trimmed
      .split(/[\n,]/)
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

function parseCoordinates(rawCoordinates, rawLat, rawLng) {
  if (rawCoordinates && typeof rawCoordinates === 'object') {
    return {
      lat: Number(rawCoordinates.lat) || 0,
      lng: Number(rawCoordinates.lng) || 0,
    };
  }
  if (typeof rawCoordinates === 'string' && rawCoordinates.trim().startsWith('{')) {
    try {
      const parsed = JSON.parse(rawCoordinates);
      return {
        lat: Number(parsed.lat) || 0,
        lng: Number(parsed.lng) || 0,
      };
    } catch {
      // Ignore malformed JSON
    }
  }
  if (rawLat !== undefined || rawLng !== undefined) {
    return {
      lat: Number(rawLat) || 0,
      lng: Number(rawLng) || 0,
    };
  }
  return undefined;
}

async function resolveUploadedAndUrlImages(req) {
  const uploadedFiles = req.files || [];
  const uploadedImages = await Promise.all(
    uploadedFiles.map((file) =>
      uploadBufferToCloudinary(
        file.buffer,
        'wanderlust/properties',
        file.mimetype
      )
    )
  );

  const rawUrls = parseArrayField(req.body.imageUrls);
  const urlImages = rawUrls.map((url) => ({ url, publicId: '' }));

  let existingImages = [];
  if (req.body.existingImages) {
    try {
      const parsed =
        typeof req.body.existingImages === 'string'
          ? JSON.parse(req.body.existingImages)
          : req.body.existingImages;
      if (Array.isArray(parsed)) {
        existingImages = parsed
          .filter((img) => img && img.url)
          .map((img) => ({ url: img.url, publicId: img.publicId || '' }));
      }
    } catch {
      // Ignore malformed JSON
    }
  }

  return [...existingImages, ...uploadedImages, ...urlImages];
}

export const getProperties = asyncHandler(async (req, res) => {
  const {
    location,
    search,
    category,
    minPrice,
    maxPrice,
    guests,
    checkIn,
    checkOut,
    sort = 'featured',
    page = 1,
    limit = 24,
  } = req.query;

  const filter = {};
  const queryText = (location || search || '').trim();

  if (queryText) {
    const pattern = new RegExp(escapeRegex(queryText), 'i');
    filter.$or = [
      { title: pattern },
      { location: pattern },
      { city: pattern },
      { country: pattern },
    ];
  }

  if (category && category !== 'All') {
    filter.category = category;
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.pricePerNight = {};
    if (minPrice !== undefined) filter.pricePerNight.$gte = Number(minPrice);
    if (maxPrice !== undefined) filter.pricePerNight.$lte = Number(maxPrice);
  }

  if (guests !== undefined) {
    filter.maxGuests = { $gte: Number(guests) };
  }

  if (checkIn && checkOut) {
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    if (!Number.isNaN(start.getTime()) && !Number.isNaN(end.getTime()) && end > start) {
      const conflictingPropertyIds = await Booking.distinct('property', {
        status: { $in: ['pending', 'confirmed'] },
        checkIn: { $lt: end },
        checkOut: { $gt: start },
      });
      if (conflictingPropertyIds.length > 0) {
        filter._id = { $nin: conflictingPropertyIds };
      }
    }
  }

  const sortMap = {
    featured: { isFeatured: -1, rating: -1, createdAt: -1 },
    newest: { createdAt: -1 },
    'price-asc': { pricePerNight: 1 },
    'price-desc': { pricePerNight: -1 },
    rating: { rating: -1, reviewCount: -1 },
  };

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(50, Math.max(1, Number(limit) || 24));
  const skip = (pageNum - 1) * limitNum;

  const [properties, total] = await Promise.all([
    Property.find(filter)
      .populate('host', 'name avatar isSuperhost bio createdAt')
      .sort(sortMap[sort] || sortMap.featured)
      .skip(skip)
      .limit(limitNum),
    Property.countDocuments(filter),
  ]);

  sendSuccess(res, {
    message: 'Properties fetched successfully',
    data: { properties },
    meta: {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum) || 1,
    },
  });
});

export const getHostProperties = asyncHandler(async (req, res) => {
  const properties = await Property.find({ host: req.user._id })
    .populate('host', 'name avatar isSuperhost bio createdAt')
    .sort({ createdAt: -1 });

  sendSuccess(res, {
    message: 'Host properties fetched successfully',
    data: { properties },
  });
});

export const getPropertyById = asyncHandler(async (req, res) => {
  const property = await Property.findById(req.params.id).populate(
    'host',
    'name avatar isSuperhost bio createdAt'
  );

  if (!property) {
    throw new ApiError(404, 'Property not found');
  }

  sendSuccess(res, {
    message: 'Property fetched successfully',
    data: { property },
  });
});

export const createProperty = asyncHandler(async (req, res) => {
  const images = await resolveUploadedAndUrlImages(req);
  if (images.length === 0) {
    throw new ApiError(400, 'Please upload or provide at least one property image.');
  }

  const location = req.body.location.trim();
  const locationParts = location.split(',').map((s) => s.trim());
  const city = (req.body.city || locationParts[0] || location).trim();
  const country = (req.body.country || locationParts[1] || 'International').trim();

  const coordinates = parseCoordinates(
    req.body.coordinates,
    req.body.lat,
    req.body.lng
  ) || { lat: 15.5916, lng: 73.7715 };

  const property = await Property.create({
    title: req.body.title,
    description: req.body.description,
    category: req.body.category,
    location,
    city,
    country,
    coordinates,
    pricePerNight: Number(req.body.pricePerNight),
    maxGuests: Number(req.body.maxGuests),
    bedrooms: Number(req.body.bedrooms) || 1,
    beds: Number(req.body.beds) || 1,
    bathrooms: Number(req.body.bathrooms) || 1,
    amenities: parseArrayField(req.body.amenities),
    images,
    host: req.user._id,
  });

  await property.populate('host', 'name avatar isSuperhost bio createdAt');

  sendSuccess(res, {
    statusCode: 201,
    message: 'Property created successfully',
    data: { property },
  });
});

export const updateProperty = asyncHandler(async (req, res) => {
  const property = await Property.findById(req.params.id);
  if (!property) {
    throw new ApiError(404, 'Property not found');
  }

  if (property.host.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'You are not allowed to modify another host’s property.');
  }

  const simpleFields = [
    'title',
    'description',
    'category',
    'location',
    'city',
    'country',
  ];

  for (const field of simpleFields) {
    if (req.body[field] !== undefined) {
      property[field] = String(req.body[field]).trim();
    }
  }

  const numericFields = ['pricePerNight', 'maxGuests', 'bedrooms', 'beds', 'bathrooms'];
  for (const field of numericFields) {
    if (req.body[field] !== undefined) {
      property[field] = Number(req.body[field]);
    }
  }

  if (req.body.amenities !== undefined) {
    property.amenities = parseArrayField(req.body.amenities);
  }

  const coordinates = parseCoordinates(
    req.body.coordinates,
    req.body.lat,
    req.body.lng
  );
  if (coordinates) {
    property.coordinates = coordinates;
  }

  const hasImageUpdate =
    (req.files && req.files.length > 0) ||
    req.body.imageUrls !== undefined ||
    req.body.existingImages !== undefined;

  if (hasImageUpdate) {
    const nextImages = await resolveUploadedAndUrlImages(req);
    if (nextImages.length === 0) {
      throw new ApiError(400, 'Property must have at least one image.');
    }

    // Clean up removed Cloudinary images
    const keptPublicIds = new Set(nextImages.map((img) => img.publicId).filter(Boolean));
    const removedPublicIds = property.images
      .map((img) => img.publicId)
      .filter((id) => id && !keptPublicIds.has(id));
    await Promise.all(removedPublicIds.map((id) => deleteFromCloudinary(id)));

    property.images = nextImages;
  }

  await property.save();
  await property.populate('host', 'name avatar isSuperhost bio createdAt');

  sendSuccess(res, {
    message: 'Property updated successfully',
    data: { property },
  });
});

export const deleteProperty = asyncHandler(async (req, res) => {
  const property = await Property.findById(req.params.id);
  if (!property) {
    throw new ApiError(404, 'Property not found');
  }

  if (property.host.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'You are not allowed to delete another host’s property.');
  }

  const publicIds = property.images.map((img) => img.publicId).filter(Boolean);
  await Promise.all(publicIds.map((id) => deleteFromCloudinary(id)));

  await Property.findByIdAndDelete(property._id);
  await Wishlist.updateMany({}, { $pull: { properties: property._id } });

  sendSuccess(res, {
    message: 'Property deleted successfully',
    data: { id: property._id },
  });
});
