import { Property, Wishlist } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const WISHLIST_POPULATE = {
  path: 'properties',
  populate: {
    path: 'host',
    select: 'name avatar isSuperhost bio createdAt',
  },
};

export const getWishlist = asyncHandler(async (req, res) => {
  const wishlist = await Wishlist.findOne({ user: req.user._id }).populate(
    WISHLIST_POPULATE
  );

  sendSuccess(res, {
    message: 'Wishlist fetched successfully',
    data: {
      properties: wishlist?.properties || [],
    },
  });
});

export const addToWishlist = asyncHandler(async (req, res) => {
  const { propertyId } = req.params;

  const exists = await Property.exists({ _id: propertyId });
  if (!exists) {
    throw new ApiError(404, 'Property not found');
  }

  const wishlist = await Wishlist.findOneAndUpdate(
    { user: req.user._id },
    { $addToSet: { properties: propertyId } },
    { new: true, upsert: true }
  ).populate(WISHLIST_POPULATE);

  sendSuccess(res, {
    message: 'Property added to wishlist',
    data: {
      properties: wishlist.properties,
    },
  });
});

export const removeFromWishlist = asyncHandler(async (req, res) => {
  const { propertyId } = req.params;

  const wishlist = await Wishlist.findOneAndUpdate(
    { user: req.user._id },
    { $pull: { properties: propertyId } },
    { new: true }
  ).populate(WISHLIST_POPULATE);

  sendSuccess(res, {
    message: 'Property removed from wishlist',
    data: {
      properties: wishlist?.properties || [],
    },
  });
});
