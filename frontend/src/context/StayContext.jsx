import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { SAMPLE_PROPERTIES } from '@/data/mockData';
import { useAuth } from '@/context/AuthContext';
import { bookingService } from '@/services/bookingService';
import { propertyService } from '@/services/propertyService';
import { reviewService } from '@/services/reviewService';
import { wishlistService } from '@/services/wishlistService';
import { datesOverlap } from '@/utils/formatters';

const StayContext = createContext(null);

export function normalizeProperty(doc) {
  if (!doc) return null;
  const rawImages = Array.isArray(doc.images) ? doc.images : [];
  const imageObjects = rawImages.map((img) =>
    typeof img === 'string'
      ? { url: img, publicId: '' }
      : { url: img.url, publicId: img.publicId || '' }
  );

  const hostObj = doc.host || {};
  const joinedYear =
    hostObj.joinedYear ||
    (hostObj.createdAt ? new Date(hostObj.createdAt).getFullYear() : 2024);

  return {
    ...doc,
    id: doc._id || doc.id,
    images: imageObjects.map((img) => img.url),
    imageObjects,
    host: {
      ...hostObj,
      id: hostObj._id || hostObj.id,
      joinedYear,
    },
  };
}

export function normalizeBooking(doc) {
  if (!doc) return null;
  const propertyObj =
    doc.property && typeof doc.property === 'object'
      ? normalizeProperty(doc.property)
      : null;
  const userObj = doc.user && typeof doc.user === 'object' ? doc.user : null;

  return {
    ...doc,
    id: doc._id || doc.id,
    propertyId: propertyObj?.id || doc.property || doc.propertyId,
    property: propertyObj,
    userId: userObj?._id || userObj?.id || doc.user || doc.userId,
    guestName: userObj?.name || doc.guestName || 'Guest',
    checkIn: typeof doc.checkIn === 'string' ? doc.checkIn.slice(0, 10) : doc.checkIn,
    checkOut:
      typeof doc.checkOut === 'string' ? doc.checkOut.slice(0, 10) : doc.checkOut,
    createdAt:
      typeof doc.createdAt === 'string'
        ? doc.createdAt.slice(0, 10)
        : doc.createdAt,
  };
}

export function normalizeReview(doc) {
  if (!doc) return null;
  const userObj = doc.user && typeof doc.user === 'object' ? doc.user : null;
  const propObj =
    doc.property && typeof doc.property === 'object'
      ? normalizeProperty(doc.property)
      : null;

  return {
    ...doc,
    id: doc._id || doc.id,
    propertyId: propObj?.id || doc.property || doc.propertyId,
    property: propObj,
    userId: userObj?._id || userObj?.id || doc.user || doc.userId,
    userName: userObj?.name || doc.userName || 'Guest',
    userAvatar: userObj?.avatar || '',
    createdAt:
      typeof doc.createdAt === 'string'
        ? doc.createdAt.slice(0, 10)
        : doc.createdAt,
  };
}

export function StayProvider({ children }) {
  const { isAuthenticated } = useAuth();

  const [properties, setProperties] = useState([]);
  const [propertiesLoading, setPropertiesLoading] = useState(true);
  const [propertiesError, setPropertiesError] = useState(null);

  const [bookings, setBookings] = useState([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);

  const [wishlistItems, setWishlistItems] = useState([]);
  const [wishlistLoading, setWishlistLoading] = useState(false);

  const fetchProperties = useCallback(async (params = {}) => {
    setPropertiesLoading(true);
    setPropertiesError(null);
    try {
      const { properties: fetched, meta } =
        await propertyService.getProperties(params);
      const normalized = fetched.map(normalizeProperty);
      setProperties(normalized);
      return { properties: normalized, meta };
    } catch (err) {
      setPropertiesError(err.message);
      setProperties((prev) => (prev.length > 0 ? prev : SAMPLE_PROPERTIES));
      return { properties: [], meta: null };
    } finally {
      setPropertiesLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProperties({ limit: 40 });
  }, [fetchProperties]);

  const fetchMyBookings = useCallback(async () => {
    if (!isAuthenticated) {
      setBookings([]);
      return [];
    }
    setBookingsLoading(true);
    try {
      const docs = await bookingService.getMyBookings();
      const normalized = docs.map(normalizeBooking);
      setBookings(normalized);
      return normalized;
    } catch {
      return [];
    } finally {
      setBookingsLoading(false);
    }
  }, [isAuthenticated]);

  const fetchWishlist = useCallback(async () => {
    if (!isAuthenticated) {
      setWishlistItems([]);
      return [];
    }
    setWishlistLoading(true);
    try {
      const docs = await wishlistService.getWishlist();
      const normalized = docs.map(normalizeProperty);
      setWishlistItems(normalized);
      return normalized;
    } catch {
      return [];
    } finally {
      setWishlistLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchMyBookings();
    fetchWishlist();
  }, [fetchMyBookings, fetchWishlist]);

  const fetchPropertyById = useCallback(async (id) => {
    const doc = await propertyService.getPropertyById(id);
    const normalized = normalizeProperty(doc);
    setProperties((prev) => {
      const exists = prev.some((p) => p.id === normalized.id);
      return exists
        ? prev.map((p) => (p.id === normalized.id ? normalized : p))
        : [normalized, ...prev];
    });
    return normalized;
  }, []);

  const wishlistIds = wishlistItems.map((item) => item.id);

  const isWishlisted = (propertyId) => wishlistIds.includes(propertyId);

  const toggleWishlist = async (propertyId) => {
    if (!isAuthenticated) {
      const err = new Error('Please log in to save stays to your wishlist.');
      err.requiresAuth = true;
      throw err;
    }
    const currentlySaved = isWishlisted(propertyId);
    const docs = currentlySaved
      ? await wishlistService.removeFromWishlist(propertyId)
      : await wishlistService.addToWishlist(propertyId);
    setWishlistItems(docs.map(normalizeProperty));
    return !currentlySaved;
  };

  const isRangeAvailable = (propertyId, checkIn, checkOut, ranges = null) => {
    if (!checkIn || !checkOut) return true;
    const sourceRanges =
      ranges ||
      bookings.filter(
        (b) => b.propertyId === propertyId && b.status !== 'cancelled'
      );
    return !sourceRanges.some((b) =>
      datesOverlap(checkIn, checkOut, b.checkIn, b.checkOut)
    );
  };

  const createBooking = async ({
    propertyId,
    checkIn,
    checkOut,
    guests,
    awaitingPayment = false,
  }) => {
    const created = await bookingService.createBooking({
      propertyId,
      checkIn,
      checkOut,
      guests,
      awaitingPayment,
    });
    const normalized = normalizeBooking(created);
    setBookings((prev) => [normalized, ...prev]);
    return normalized;
  };

  const cancelBooking = async (bookingId) => {
    const updated = await bookingService.cancelBooking(bookingId);
    const normalized = normalizeBooking(updated);
    setBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? normalized : b))
    );
    return normalized;
  };

  const updateBookingStatus = async (bookingId, status) => {
    const updated = await bookingService.updateBookingStatus(bookingId, status);
    const normalized = normalizeBooking(updated);
    setBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? normalized : b))
    );
    return normalized;
  };

  const addProperty = async (formData) => {
    const created = await propertyService.createProperty(formData);
    const normalized = normalizeProperty(created);
    setProperties((prev) => [normalized, ...prev]);
    return normalized;
  };

  const updateProperty = async (propertyId, formData) => {
    const updated = await propertyService.updateProperty(propertyId, formData);
    const normalized = normalizeProperty(updated);
    setProperties((prev) =>
      prev.map((p) => (p.id === propertyId ? normalized : p))
    );
    return normalized;
  };

  const deleteProperty = async (propertyId) => {
    await propertyService.deleteProperty(propertyId);
    setProperties((prev) => prev.filter((p) => p.id !== propertyId));
    setWishlistItems((prev) => prev.filter((p) => p.id !== propertyId));
  };

  const syncPropertyRating = useCallback((propertyId, rating, reviewCount) => {
    setProperties((prev) =>
      prev.map((p) =>
        p.id === propertyId ? { ...p, rating, reviewCount } : p
      )
    );
  }, []);

  const fetchPropertyReviews = useCallback(async (propertyId) => {
    const docs = await reviewService.getPropertyReviews(propertyId);
    return docs.map(normalizeReview);
  }, []);

  return (
    <StayContext.Provider
      value={{
        properties,
        propertiesLoading,
        propertiesError,
        fetchProperties,
        fetchPropertyById,
        wishlistItems,
        wishlistIds,
        wishlistLoading,
        fetchWishlist,
        toggleWishlist,
        isWishlisted,
        bookings,
        bookingsLoading,
        fetchMyBookings,
        isRangeAvailable,
        createBooking,
        cancelBooking,
        updateBookingStatus,
        addProperty,
        updateProperty,
        deleteProperty,
        fetchPropertyReviews,
        syncPropertyRating,
      }}
    >
      {children}
    </StayContext.Provider>
  );
}

export function useStays() {
  const ctx = useContext(StayContext);
  if (!ctx) {
    throw new Error('useStays must be used inside StayProvider');
  }
  return ctx;
}
