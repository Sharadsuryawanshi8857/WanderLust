import { Booking, Property, Review } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getPropertyReviews = asyncHandler(async (req, res) => {
  const { propertyId } = req.params;

  const reviews = await Review.find({ property: propertyId })
    .populate('user', 'name avatar')
    .sort({ createdAt: -1 });

  sendSuccess(res, {
    message: 'Reviews fetched successfully',
    data: { reviews },
  });
});

export const getReviewEligibility = asyncHandler(async (req, res) => {
  const { propertyId } = req.params;

  const [completedBooking, existingReview] = await Promise.all([
    Booking.findOne({
      property: propertyId,
      user: req.user._id,
      status: 'completed',
    })
      .select('_id')
      .lean(),
    Review.findOne({
      property: propertyId,
      user: req.user._id,
    })
      .select('_id')
      .lean(),
  ]);

  sendSuccess(res, {
    message: 'Review eligibility checked',
    data: {
      hasCompletedStay: Boolean(completedBooking),
      hasReviewed: Boolean(existingReview),
      canReview: Boolean(completedBooking) && !existingReview,
    },
  });
});

export const getMyReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ user: req.user._id })
    .populate('property', 'title location category images rating')
    .sort({ createdAt: -1 });

  sendSuccess(res, {
    message: 'Your reviews fetched successfully',
    data: { reviews },
  });
});

export const createReview = asyncHandler(async (req, res) => {
  const { propertyId, rating, comment } = req.body;

  const property = await Property.findById(propertyId);
  if (!property) {
    throw new ApiError(404, 'Property not found');
  }

  const completedBooking = await Booking.findOne({
    property: propertyId,
    user: req.user._id,
    status: 'completed',
  }).select('_id');

  if (!completedBooking) {
    throw new ApiError(
      403,
      'You can only review properties where you have completed a stay.'
    );
  }

  const existing = await Review.findOne({
    property: propertyId,
    user: req.user._id,
  }).select('_id');

  if (existing) {
    throw new ApiError(409, 'You have already reviewed this property.');
  }

  const review = await Review.create({
    property: propertyId,
    user: req.user._id,
    booking: completedBooking._id,
    rating: Number(rating),
    comment: comment.trim(),
  });

  await review.populate('user', 'name avatar');
  const updatedProperty = await Property.findById(propertyId).select(
    'rating reviewCount'
  );

  sendSuccess(res, {
    statusCode: 201,
    message: 'Review published successfully',
    data: {
      review,
      propertyRating: updatedProperty?.rating ?? 0,
      propertyReviewCount: updatedProperty?.reviewCount ?? 0,
    },
  });
});

export const updateReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) {
    throw new ApiError(404, 'Review not found');
  }

  if (review.user.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'You can only edit your own reviews.');
  }

  if (req.body.rating !== undefined) review.rating = Number(req.body.rating);
  if (req.body.comment !== undefined) review.comment = req.body.comment.trim();

  await review.save();
  await review.populate('user', 'name avatar');

  const updatedProperty = await Property.findById(review.property).select(
    'rating reviewCount'
  );

  sendSuccess(res, {
    message: 'Review updated successfully',
    data: {
      review,
      propertyRating: updatedProperty?.rating ?? 0,
      propertyReviewCount: updatedProperty?.reviewCount ?? 0,
    },
  });
});

export const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) {
    throw new ApiError(404, 'Review not found');
  }

  if (review.user.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'You can only delete your own reviews.');
  }

  await Review.findOneAndDelete({ _id: review._id });

  const updatedProperty = await Property.findById(review.property).select(
    'rating reviewCount'
  );

  sendSuccess(res, {
    message: 'Review deleted successfully',
    data: {
      id: review._id,
      propertyId: review.property,
      propertyRating: updatedProperty?.rating ?? 0,
      propertyReviewCount: updatedProperty?.reviewCount ?? 0,
    },
  });
});
