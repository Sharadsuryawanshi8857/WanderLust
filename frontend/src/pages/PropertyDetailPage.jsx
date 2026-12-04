import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  ArrowLeft,
  Bath,
  BedDouble,
  Check,
  Edit3,
  Heart,
  MapPin,
  Shield,
  Star,
  Trash2,
  Users,
} from 'lucide-react';
import { Avatar, Badge, Button, Card, Modal, Skeleton } from '@/components/ui';
import { BookingWidget } from '@/components/stays/BookingWidget';
import { PropertyLocationMap } from '@/components/stays/PropertyLocationMap';
import { useAuth } from '@/context/AuthContext';
import { normalizeReview, useStays } from '@/context/StayContext';
import { reviewService } from '@/services/reviewService';
import { formatDate } from '@/utils/formatters';

export default function PropertyDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const {
    properties,
    fetchPropertyById,
    fetchPropertyReviews,
    syncPropertyRating,
    isWishlisted,
    toggleWishlist,
  } = useStays();

  const property = properties.find((p) => p.id === id);
  const [loadingDetail, setLoadingDetail] = useState(!property);
  const [propertyReviews, setPropertyReviews] = useState([]);
  const [eligibility, setEligibility] = useState({
    canReview: false,
    hasCompletedStay: false,
    hasReviewed: false,
  });

  const [galleryIndex, setGalleryIndex] = useState(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  const [editingReviewId, setEditingReviewId] = useState(null);
  const [editRating, setEditRating] = useState(5);
  const [editComment, setEditComment] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      if (!id) return;
      if (!property) setLoadingDetail(true);
      try {
        const [, fetchedReviews] = await Promise.all([
          fetchPropertyById(id),
          fetchPropertyReviews(id),
        ]);
        if (active) {
          setPropertyReviews(fetchedReviews);
        }
      } catch {
        // Handled by not-found state if unavailable
      } finally {
        if (active) setLoadingDetail(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [id, fetchPropertyById, fetchPropertyReviews]);

  useEffect(() => {
    let active = true;
    async function loadEligibility() {
      if (!id || !isAuthenticated) {
        if (active) {
          setEligibility({
            canReview: false,
            hasCompletedStay: false,
            hasReviewed: false,
          });
        }
        return;
      }
      try {
        const data = await reviewService.checkEligibility(id);
        if (active) setEligibility(data);
      } catch {
        // Ignore eligibility lookup failure
      }
    }
    loadEligibility();
    return () => {
      active = false;
    };
  }, [id, isAuthenticated]);

  if (loadingDetail && !property) {
    return (
      <div className="container-app space-y-6 py-10">
        <Skeleton className="h-10 w-72" />
        <Skeleton className="h-[400px] w-full rounded-3xl" />
        <Skeleton className="h-56 w-full rounded-2xl" />
      </div>
    );
  }

  if (!property) {
    return (
      <div className="container-app py-20 text-center">
        <h1 className="font-display text-3xl font-semibold text-pine-900">
          Property not found
        </h1>
        <p className="mt-2 text-sm text-sand-500">
          This listing may have been removed by its host.
        </p>
        <Link to="/listings">
          <Button className="mt-6">Back to Listings</Button>
        </Link>
      </div>
    );
  }

  const saved = isWishlisted(property.id);

  const handleToggleWishlist = async () => {
    try {
      const added = await toggleWishlist(property.id);
      toast.success(added ? 'Saved to your wishlist' : 'Removed from wishlist');
    } catch (err) {
      if (err.requiresAuth) {
        toast('Please log in to save stays to your wishlist.', { icon: '🔑' });
        navigate('/login');
      } else {
        toast.error(err.message || 'Could not update wishlist.');
      }
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (reviewComment.trim().length < 5) {
      toast.error('Please write at least 5 characters about your stay.');
      return;
    }

    setIsSubmittingReview(true);
    try {
      const data = await reviewService.createReview({
        propertyId: property.id,
        rating: reviewRating,
        comment: reviewComment.trim(),
      });
      const created = normalizeReview(data.review);
      setPropertyReviews((prev) => [created, ...prev]);
      syncPropertyRating(
        property.id,
        data.propertyRating,
        data.propertyReviewCount
      );
      setEligibility((prev) => ({
        ...prev,
        canReview: false,
        hasReviewed: true,
      }));
      setReviewComment('');
      setReviewRating(5);
      toast.success('Thank you! Your review has been published.');
    } catch (err) {
      toast.error(err.message || 'Unable to submit review.');
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const handleSaveEdit = async (reviewId) => {
    if (editComment.trim().length < 5) {
      toast.error('Review comment must be at least 5 characters.');
      return;
    }
    try {
      const data = await reviewService.updateReview(reviewId, {
        rating: editRating,
        comment: editComment.trim(),
      });
      const updated = normalizeReview(data.review);
      setPropertyReviews((prev) =>
        prev.map((r) => (r.id === reviewId ? updated : r))
      );
      syncPropertyRating(
        property.id,
        data.propertyRating,
        data.propertyReviewCount
      );
      setEditingReviewId(null);
      toast.success('Review updated.');
    } catch (err) {
      toast.error(err.message || 'Failed to update review.');
    }
  };

  const handleDeleteReview = async (reviewId) => {
    try {
      const data = await reviewService.deleteReview(reviewId);
      setPropertyReviews((prev) => prev.filter((r) => r.id !== reviewId));
      syncPropertyRating(
        property.id,
        data.propertyRating,
        data.propertyReviewCount
      );
      setEligibility((prev) => ({
        ...prev,
        hasReviewed: false,
        canReview: prev.hasCompletedStay,
      }));
      toast.success('Review removed.');
    } catch (err) {
      toast.error(err.message || 'Failed to delete review.');
    }
  };

  return (
    <div className="container-app space-y-10 py-8 sm:py-10">
      {/* Breadcrumb & Header */}
      <div className="space-y-4">
        <Link
          to="/listings"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-sand-700 hover:text-pine-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to all stays
        </Link>

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="pine">{property.category}</Badge>
              {property.host?.isSuperhost && <Badge variant="brand">Superhost</Badge>}
            </div>
            <h1 className="font-display text-3xl font-semibold text-pine-900 sm:text-4xl">
              {property.title}
            </h1>
            <div className="flex flex-wrap items-center gap-3 text-sm text-sand-700">
              <span className="inline-flex items-center gap-1 font-semibold text-sand-900 tabular-nums">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                {property.rating > 0 ? property.rating.toFixed(2) : 'New'} ·{' '}
                {propertyReviews.length} review
                {propertyReviews.length === 1 ? '' : 's'}
              </span>
              <span>·</span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-4 w-4 text-brand-500" />
                {property.location}
              </span>
            </div>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={handleToggleWishlist}
            leftIcon={
              <Heart
                className={
                  saved ? 'h-4 w-4 fill-brand-500 text-brand-500' : 'h-4 w-4'
                }
              />
            }
          >
            {saved ? 'Saved' : 'Save stay'}
          </Button>
        </div>
      </div>

      {/* Multi-Image Gallery */}
      <div className="grid gap-3 overflow-hidden rounded-3xl sm:h-[430px] sm:grid-cols-4 sm:grid-rows-2">
        <button
          type="button"
          onClick={() => setGalleryIndex(0)}
          className="relative overflow-hidden sm:col-span-2 sm:row-span-2"
        >
          <img
            src={property.images[0]}
            alt={`${property.title} primary view`}
            className="h-64 w-full object-cover transition duration-500 hover:scale-105 sm:h-full"
          />
        </button>
        {property.images.slice(1, 5).map((imgUrl, idx) => (
          <button
            key={`${imgUrl}-${idx}`}
            type="button"
            onClick={() => setGalleryIndex(idx + 1)}
            className="relative hidden overflow-hidden sm:block"
          >
            <img
              src={imgUrl}
              alt={`${property.title} view ${idx + 2}`}
              className="h-full w-full object-cover transition duration-500 hover:scale-105"
            />
          </button>
        ))}
      </div>

      {/* Main Content + Booking Sidebar */}
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="space-y-8 lg:col-span-7 xl:col-span-8">
          {/* Capacity Summary & Host */}
          <div className="flex flex-col justify-between gap-4 border-b border-sand-200 pb-6 sm:flex-row sm:items-center">
            <div className="space-y-1.5">
              <h2 className="font-display text-2xl font-semibold text-pine-900">
                Hosted by {property.host?.name}
              </h2>
              <div className="flex flex-wrap items-center gap-4 text-sm text-sand-700">
                <span className="inline-flex items-center gap-1.5">
                  <Users className="h-4 w-4 text-pine-700" />
                  {property.maxGuests} guests
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <BedDouble className="h-4 w-4 text-pine-700" />
                  {property.bedrooms} bedrooms · {property.beds} beds
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Bath className="h-4 w-4 text-pine-700" />
                  {property.bathrooms} baths
                </span>
              </div>
            </div>
            <Avatar name={property.host?.name} size="lg" />
          </div>

          {/* Description */}
          <div className="space-y-3 border-b border-sand-200 pb-6">
            <h3 className="font-display text-xl font-semibold text-pine-900">
              About this space
            </h3>
            <p className="leading-relaxed text-sand-700">{property.description}</p>
          </div>

          {/* Amenities */}
          <div className="space-y-4 border-b border-sand-200 pb-6">
            <h3 className="font-display text-xl font-semibold text-pine-900">
              What this place offers
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              {property.amenities.map((amenity) => (
                <div
                  key={amenity}
                  className="flex items-center gap-3 rounded-xl border border-sand-200 bg-white px-4 py-3 text-sm font-medium text-sand-800"
                >
                  <Check className="h-4 w-4 text-pine-700" />
                  <span>{amenity}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Host Card */}
          <Card className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <Avatar name={property.host?.name} size="lg" />
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-display text-lg font-semibold text-pine-900">
                    {property.host?.name}
                  </h3>
                  {property.host?.isSuperhost && (
                    <Badge variant="brand">Superhost</Badge>
                  )}
                </div>
                <p className="text-xs text-sand-500">
                  Hosting since {property.host?.joinedYear}
                </p>
                <p className="text-sm text-sand-700">{property.host?.bio}</p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2 text-xs font-semibold text-pine-700">
              <Shield className="h-4 w-4" />
              Identity Verified
            </div>
          </Card>

          {/* Location Map */}
          <div className="space-y-3">
            <h3 className="font-display text-xl font-semibold text-pine-900">
              Where you&apos;ll be
            </h3>
            <PropertyLocationMap
              location={property.location}
              coordinates={property.coordinates}
            />
          </div>

          {/* Reviews & Ratings */}
          <div className="space-y-6 border-t border-sand-200 pt-8">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 font-display text-2xl font-semibold text-pine-900">
                <Star className="h-5 w-5 fill-amber-400 text-amber-400" />
                {property.rating > 0 ? property.rating.toFixed(2) : 'New'} ·{' '}
                {propertyReviews.length} Review
                {propertyReviews.length === 1 ? '' : 's'}
              </h3>
            </div>

            {isAuthenticated && eligibility.canReview ? (
              <Card className="space-y-4 bg-sand-100/60">
                <h4 className="font-semibold text-pine-900">
                  Leave a review for your completed stay
                </h4>
                <form onSubmit={handleReviewSubmit} className="space-y-3">
                  <div className="flex items-center gap-3">
                    <label
                      htmlFor="review-rating"
                      className="text-xs font-semibold uppercase tracking-wider text-sand-700"
                    >
                      Rating
                    </label>
                    <select
                      id="review-rating"
                      value={reviewRating}
                      onChange={(e) => setReviewRating(Number(e.target.value))}
                      className="rounded-xl border border-sand-300 bg-white px-3 py-1.5 text-sm font-semibold"
                    >
                      {[5, 4, 3, 2, 1].map((n) => (
                        <option key={n} value={n}>
                          {n} Star{n > 1 ? 's' : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                  <textarea
                    rows={3}
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Share highlights of the stay, host hospitality, and neighborhood..."
                    className="w-full rounded-xl border border-sand-300 bg-white p-3 text-sm focus:border-pine-700 focus:outline-none"
                  />
                  <Button type="submit" size="sm" isLoading={isSubmittingReview}>
                    Publish Review
                  </Button>
                </form>
              </Card>
            ) : (
              <p className="rounded-2xl border border-sand-200 bg-white px-4 py-3 text-xs text-sand-600">
                {eligibility.hasReviewed
                  ? 'You have already reviewed this property. You can edit or delete your review below.'
                  : 'Only guests with a completed stay at this property can submit a review.'}
              </p>
            )}

            {/* Reviews List */}
            {propertyReviews.length > 0 ? (
              <div className="grid gap-4 sm:grid-cols-2">
                {propertyReviews.map((review) => {
                  const isOwn = user?.id === review.userId;
                  return (
                    <Card key={review.id} padding="sm" className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <Avatar
                            name={review.userName}
                            src={review.userAvatar}
                            size="sm"
                          />
                          <div>
                            <p className="text-sm font-semibold text-sand-900">
                              {review.userName}
                            </p>
                            <p className="text-xs text-sand-500">
                              {formatDate(review.createdAt)}
                            </p>
                          </div>
                        </div>
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-sand-900">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                          {review.rating}
                        </span>
                      </div>

                      {editingReviewId === review.id ? (
                        <div className="space-y-2">
                          <select
                            value={editRating}
                            onChange={(e) => setEditRating(Number(e.target.value))}
                            className="rounded-xl border border-sand-300 bg-white px-2.5 py-1 text-xs font-semibold"
                          >
                            {[5, 4, 3, 2, 1].map((n) => (
                              <option key={n} value={n}>
                                {n} Star{n > 1 ? 's' : ''}
                              </option>
                            ))}
                          </select>
                          <textarea
                            rows={2}
                            value={editComment}
                            onChange={(e) => setEditComment(e.target.value)}
                            className="w-full rounded-xl border border-sand-300 p-2 text-xs"
                          />
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              onClick={() => handleSaveEdit(review.id)}
                            >
                              Save
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => setEditingReviewId(null)}
                            >
                              Cancel
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <p className="text-sm leading-relaxed text-sand-700">
                          {review.comment}
                        </p>
                      )}

                      {isOwn && editingReviewId !== review.id && (
                        <div className="flex items-center gap-3 pt-1 text-xs">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingReviewId(review.id);
                              setEditRating(review.rating);
                              setEditComment(review.comment);
                            }}
                            className="inline-flex items-center gap-1 font-medium text-pine-700 hover:underline"
                          >
                            <Edit3 className="h-3.5 w-3.5" /> Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteReview(review.id)}
                            className="inline-flex items-center gap-1 font-medium text-status-danger hover:underline"
                          >
                            <Trash2 className="h-3.5 w-3.5" /> Delete
                          </button>
                        </div>
                      )}
                    </Card>
                  );
                })}
              </div>
            ) : (
              <p className="text-sm text-sand-500">No reviews yet.</p>
            )}
          </div>
        </div>

        {/* Sticky Booking Widget */}
        <div className="lg:col-span-5 xl:col-span-4">
          <BookingWidget property={property} />
        </div>
      </div>

      {/* Lightbox Modal for Photos */}
      <Modal
        isOpen={galleryIndex !== null}
        onClose={() => setGalleryIndex(null)}
        title={`${property.title} · Photo ${(galleryIndex ?? 0) + 1} of ${property.images.length}`}
        maxWidth="max-w-4xl"
      >
        {galleryIndex !== null && (
          <div className="space-y-4">
            <img
              src={property.images[galleryIndex]}
              alt={property.title}
              className="max-h-[65vh] w-full rounded-2xl object-cover"
            />
            <div className="flex justify-between">
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  setGalleryIndex(
                    (galleryIndex - 1 + property.images.length) %
                      property.images.length
                  )
                }
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  setGalleryIndex((galleryIndex + 1) % property.images.length)
                }
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
