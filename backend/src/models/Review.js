import mongoose from 'mongoose';
import { Property } from './Property.js';

const reviewSchema = new mongoose.Schema(
  {
    property: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Property',
      required: [true, 'Review must belong to a property'],
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Review must belong to a user'],
    },
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
    },
    rating: {
      type: Number,
      required: [true, 'Rating is required'],
      min: [1, 'Rating must be between 1 and 5'],
      max: [5, 'Rating must be between 1 and 5'],
    },
    comment: {
      type: String,
      required: [true, 'Review comment is required'],
      trim: true,
      minlength: [5, 'Comment must be at least 5 characters'],
      maxlength: [1000, 'Comment cannot exceed 1000 characters'],
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate reviews by the same user for the same property
reviewSchema.index({ property: 1, user: 1 }, { unique: true });
reviewSchema.index({ property: 1, createdAt: -1 });

reviewSchema.statics.recalculatePropertyRating = async function recalculatePropertyRating(
  propertyId
) {
  const stats = await this.aggregate([
    { $match: { property: new mongoose.Types.ObjectId(propertyId) } },
    {
      $group: {
        _id: '$property',
        reviewCount: { $sum: 1 },
        avgRating: { $avg: '$rating' },
      },
    },
  ]);

  if (stats.length > 0) {
    await Property.findByIdAndUpdate(propertyId, {
      reviewCount: stats[0].reviewCount,
      rating: Number(stats[0].avgRating.toFixed(2)),
    });
  } else {
    await Property.findByIdAndUpdate(propertyId, {
      reviewCount: 0,
      rating: 0,
    });
  }
};

reviewSchema.post('save', async function onReviewSaved() {
  await this.constructor.recalculatePropertyRating(this.property);
});

reviewSchema.post('findOneAndDelete', async function onReviewDeleted(doc) {
  if (doc) {
    await doc.constructor.recalculatePropertyRating(doc.property);
  }
});

export const Review = mongoose.model('Review', reviewSchema);
