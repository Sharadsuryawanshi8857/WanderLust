import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Building2,
  CalendarCheck,
  DollarSign,
  Edit3,
  ImagePlus,
  Plus,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { Badge, Button, Card, Input, Modal, Skeleton } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import {
  normalizeBooking,
  normalizeProperty,
  useStays,
} from '@/context/StayContext';
import { AMENITIES_LIST, PROPERTY_CATEGORIES } from '@/data/mockData';
import { bookingService } from '@/services/bookingService';
import { propertyService } from '@/services/propertyService';
import { formatCurrency, formatDate } from '@/utils/formatters';
import { optimizeImageFile } from '@/utils/imageUpload';

const EMPTY_FORM = {
  title: '',
  location: '',
  category: 'Villas',
  pricePerNight: 180,
  maxGuests: 4,
  bedrooms: 2,
  beds: 2,
  bathrooms: 2,
  lat: 15.5916,
  lng: 73.7715,
  description: '',
  amenities: ['High-Speed Wi-Fi', 'Full Kitchen'],
  imageUrlsText: '',
};

export default function HostDashboardPage() {
  const { user } = useAuth();
  const {
    addProperty,
    updateProperty,
    deleteProperty,
    updateBookingStatus,
  } = useStays();

  const [hostProperties, setHostProperties] = useState([]);
  const [hostBookings, setHostBookings] = useState([]);
  const [loadingProperties, setLoadingProperties] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [existingImages, setExistingImages] = useState([]);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [filePreviews, setFilePreviews] = useState([]);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadHostDashboard() {
      setLoadingProperties(true);
      try {
        const [propDocs, bookingDocs] = await Promise.all([
          propertyService.getMyHostProperties(),
          bookingService.getHostBookings(),
        ]);
        if (active) {
          setHostProperties(propDocs.map(normalizeProperty));
          setHostBookings(bookingDocs.map(normalizeBooking));
        }
      } catch (err) {
        if (active) {
          toast.error(err.message || 'Failed to load your host dashboard.');
        }
      } finally {
        if (active) setLoadingProperties(false);
      }
    }
    loadHostDashboard();
    return () => {
      active = false;
    };
  }, [user?.id]);

  useEffect(() => {
    const urls = selectedFiles.map((file) => URL.createObjectURL(file));
    setFilePreviews(urls);
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [selectedFiles]);

  const totalRevenue = hostBookings
    .filter((b) => b.status === 'confirmed' || b.status === 'completed')
    .reduce((sum, b) => sum + b.totalPrice, 0);

  const avgRating =
    hostProperties.length > 0
      ? (
          hostProperties.reduce((sum, p) => sum + (p.rating || 0), 0) /
          hostProperties.length
        ).toFixed(2)
      : '—';

  const openAddModal = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setExistingImages([]);
    setSelectedFiles([]);
    setModalOpen(true);
  };

  const openEditModal = (property) => {
    setEditingId(property.id);
    setForm({
      title: property.title,
      location: property.location,
      category: property.category,
      pricePerNight: property.pricePerNight,
      maxGuests: property.maxGuests,
      bedrooms: property.bedrooms,
      beds: property.beds,
      bathrooms: property.bathrooms,
      lat: property.coordinates?.lat ?? 15.5916,
      lng: property.coordinates?.lng ?? 73.7715,
      description: property.description,
      amenities: property.amenities || [],
      imageUrlsText: '',
    });
    setExistingImages(property.imageObjects || []);
    setSelectedFiles([]);
    setModalOpen(true);
  };

  const toggleAmenity = (amenity) => {
    setForm((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter((a) => a !== amenity)
        : [...prev.amenities, amenity],
    }));
  };

  const handleFileChange = async (e) => {
    const files = Array.from(e.target.files || []);
    const optimized = await Promise.all(files.map((f) => optimizeImageFile(f)));
    setSelectedFiles((prev) => [...prev, ...optimized].slice(0, 6));
  };

  const handleSaveProperty = async (e) => {
    e.preventDefault();
    if (form.title.trim().length < 4) {
      toast.error('Title must be at least 4 characters.');
      return;
    }
    if (form.description.trim().length < 20) {
      toast.error('Description must be at least 20 characters.');
      return;
    }
    if (!form.location.trim()) {
      toast.error('Location is required.');
      return;
    }

    const extraUrls = form.imageUrlsText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    if (
      existingImages.length === 0 &&
      selectedFiles.length === 0 &&
      extraUrls.length === 0
    ) {
      toast.error('Please upload image files or enter at least one image URL.');
      return;
    }

    const formData = new FormData();
    formData.append('title', form.title.trim());
    formData.append('location', form.location.trim());
    formData.append('category', form.category);
    formData.append('pricePerNight', String(form.pricePerNight));
    formData.append('maxGuests', String(form.maxGuests));
    formData.append('bedrooms', String(form.bedrooms));
    formData.append('beds', String(form.beds));
    formData.append('bathrooms', String(form.bathrooms));
    formData.append('description', form.description.trim());
    formData.append('amenities', JSON.stringify(form.amenities));
    formData.append(
      'coordinates',
      JSON.stringify({ lat: Number(form.lat) || 0, lng: Number(form.lng) || 0 })
    );

    if (editingId) {
      formData.append('existingImages', JSON.stringify(existingImages));
    }
    if (extraUrls.length > 0) {
      formData.append('imageUrls', JSON.stringify(extraUrls));
    }
    selectedFiles.forEach((file) => {
      formData.append('images', file);
    });

    setIsSaving(true);
    try {
      if (editingId) {
        const updated = await updateProperty(editingId, formData);
        setHostProperties((prev) =>
          prev.map((p) => (p.id === editingId ? updated : p))
        );
        toast.success('Property updated!');
      } else {
        const created = await addProperty(formData);
        setHostProperties((prev) => [created, ...prev]);
        toast.success('New property published to Wanderlust!');
      }
      setModalOpen(false);
    } catch (err) {
      toast.error(err.message || 'Unable to save property.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteProperty = async (property) => {
    try {
      await deleteProperty(property.id);
      setHostProperties((prev) => prev.filter((p) => p.id !== property.id));
      toast.success(`Deleted "${property.title}"`);
    } catch (err) {
      toast.error(err.message || 'Failed to delete property.');
    }
  };

  const handleHostBookingStatus = async (bookingId, status) => {
    try {
      const updated = await updateBookingStatus(bookingId, status);
      setHostBookings((prev) =>
        prev.map((b) => (b.id === bookingId ? updated : b))
      );
      toast.success(`Booking marked as ${status}.`);
    } catch (err) {
      toast.error(err.message || 'Failed to update booking status.');
    }
  };

  return (
    <div className="container-app space-y-10 py-8 sm:py-10">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-3xl font-semibold text-pine-900 sm:text-4xl">
            Host Dashboard
          </h1>
          <p className="mt-1 text-sm text-sand-500">
            Manage your listings, Cloudinary images, pricing, and guest reservations.
          </p>
        </div>
        <Button leftIcon={<Plus className="h-4 w-4" />} onClick={openAddModal}>
          Add New Property
        </Button>
      </div>

      {/* KPI Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="flex items-center gap-4">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-pine-50 text-pine-700">
            <Building2 className="h-5 w-5" />
          </span>
          <div>
            <p className="text-xs font-medium text-sand-500">Active Listings</p>
            <p className="text-2xl font-bold text-sand-900 tabular-nums">
              {hostProperties.length}
            </p>
          </div>
        </Card>
        <Card className="flex items-center gap-4">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-50 text-brand-500">
            <CalendarCheck className="h-5 w-5" />
          </span>
          <div>
            <p className="text-xs font-medium text-sand-500">Booking Requests</p>
            <p className="text-2xl font-bold text-sand-900 tabular-nums">
              {hostBookings.length}
            </p>
          </div>
        </Card>
        <Card className="flex items-center gap-4">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-status-success">
            <DollarSign className="h-5 w-5" />
          </span>
          <div>
            <p className="text-xs font-medium text-sand-500">Confirmed Revenue</p>
            <p className="text-2xl font-bold text-sand-900 tabular-nums">
              {formatCurrency(totalRevenue)}
            </p>
          </div>
        </Card>
        <Card className="flex items-center gap-4">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-50 text-amber-500">
            <Star className="h-5 w-5" />
          </span>
          <div>
            <p className="text-xs font-medium text-sand-500">Average Rating</p>
            <p className="text-2xl font-bold text-sand-900 tabular-nums">
              {avgRating}
            </p>
          </div>
        </Card>
      </div>

      {/* Listed Properties */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-semibold text-pine-900">
          Your Listed Properties
        </h2>

        {loadingProperties ? (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <Skeleton key={item} className="h-72 w-full rounded-2xl" />
            ))}
          </div>
        ) : hostProperties.length > 0 ? (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {hostProperties.map((property) => (
              <Card key={property.id} padding="none" className="overflow-hidden">
                <div className="relative aspect-[16/10] bg-sand-200">
                  <img
                    src={property.images[0]}
                    alt={property.title}
                    className="h-full w-full object-cover"
                  />
                  <Badge
                    variant="sand"
                    className="absolute left-3 top-3 bg-white/95 text-sand-900"
                  >
                    {property.category}
                  </Badge>
                </div>
                <div className="space-y-3 p-4">
                  <div>
                    <Link
                      to={`/properties/${property.id}`}
                      className="font-display text-lg font-semibold text-pine-900 hover:text-brand-600"
                    >
                      {property.title}
                    </Link>
                    <p className="text-xs text-sand-500">{property.location}</p>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-bold text-sand-900 tabular-nums">
                      {formatCurrency(property.pricePerNight)} / night
                    </span>
                    <span className="text-xs text-sand-500">
                      Up to {property.maxGuests} guests
                    </span>
                  </div>
                  <div className="flex gap-2 border-t border-sand-100 pt-3">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      leftIcon={<Edit3 className="h-3.5 w-3.5" />}
                      onClick={() => openEditModal(property)}
                    >
                      Edit
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-status-danger hover:bg-rose-50"
                      leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                      onClick={() => handleDeleteProperty(property)}
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="py-12 text-center">
            <p className="text-sm text-sand-600">
              You haven&apos;t added any properties yet. Click &ldquo;Add New Property&rdquo; to publish your first stay.
            </p>
          </Card>
        )}
      </section>

      {/* Booking Requests */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-semibold text-pine-900">
          Booking Requests &amp; Reservations
        </h2>

        {hostBookings.length > 0 ? (
          <div className="space-y-3">
            {hostBookings.map((booking) => {
              const prop =
                booking.property ||
                hostProperties.find((p) => p.id === booking.propertyId);
              return (
                <Card
                  key={booking.id}
                  padding="sm"
                  className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Badge
                        variant={
                          booking.status === 'confirmed'
                            ? 'success'
                            : booking.status === 'pending'
                            ? 'warning'
                            : booking.status === 'cancelled'
                            ? 'danger'
                            : 'pine'
                        }
                        className="capitalize"
                      >
                        {booking.status}
                      </Badge>
                      <span className="text-sm font-semibold text-pine-900">
                        {prop?.title}
                      </span>
                    </div>
                    <p className="text-xs text-sand-600">
                      Guest: <span className="font-semibold">{booking.guestName}</span> ·{' '}
                      {formatDate(booking.checkIn)} → {formatDate(booking.checkOut)} ·{' '}
                      {booking.guests} guests
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-base font-bold text-sand-900 tabular-nums">
                      {formatCurrency(booking.totalPrice)}
                    </span>
                    {booking.status === 'pending' && (
                      <>
                        <Button
                          size="sm"
                          onClick={() =>
                            handleHostBookingStatus(booking.id, 'confirmed')
                          }
                        >
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            handleHostBookingStatus(booking.id, 'cancelled')
                          }
                        >
                          Decline
                        </Button>
                      </>
                    )}
                    {booking.status === 'confirmed' && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          handleHostBookingStatus(booking.id, 'completed')
                        }
                      >
                        Mark Completed
                      </Button>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        ) : (
          <Card className="py-10 text-center">
            <p className="text-sm text-sand-500">No guest bookings yet.</p>
          </Card>
        )}
      </section>

      {/* Add / Edit Property Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Property' : 'Add New Property'}
      >
        <form onSubmit={handleSaveProperty} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Property Title"
              placeholder="Sunlit Heritage Villa"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
            <Input
              label="Location (City, Country)"
              placeholder="Assagao, Goa, India"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <label
                htmlFor="prop-category"
                className="block text-xs font-semibold uppercase tracking-wider text-sand-700"
              >
                Category
              </label>
              <select
                id="prop-category"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="h-11 w-full rounded-xl border border-sand-300 bg-white px-3 text-sm"
              >
                {PROPERTY_CATEGORIES.filter((c) => c.id !== 'All').map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>
            <Input
              label="Price / Night ($)"
              type="number"
              min={20}
              value={form.pricePerNight}
              onChange={(e) => setForm({ ...form, pricePerNight: e.target.value })}
            />
            <Input
              label="Max Guests"
              type="number"
              min={1}
              max={30}
              value={form.maxGuests}
              onChange={(e) => setForm({ ...form, maxGuests: e.target.value })}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-5">
            <Input
              label="Bedrooms"
              type="number"
              min={1}
              value={form.bedrooms}
              onChange={(e) => setForm({ ...form, bedrooms: e.target.value })}
            />
            <Input
              label="Beds"
              type="number"
              min={1}
              value={form.beds}
              onChange={(e) => setForm({ ...form, beds: e.target.value })}
            />
            <Input
              label="Baths"
              type="number"
              min={1}
              value={form.bathrooms}
              onChange={(e) => setForm({ ...form, bathrooms: e.target.value })}
            />
            <Input
              label="Latitude"
              type="number"
              step="any"
              value={form.lat}
              onChange={(e) => setForm({ ...form, lat: e.target.value })}
            />
            <Input
              label="Longitude"
              type="number"
              step="any"
              value={form.lng}
              onChange={(e) => setForm({ ...form, lng: e.target.value })}
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="prop-desc"
              className="block text-xs font-semibold uppercase tracking-wider text-sand-700"
            >
              Description
            </label>
            <textarea
              id="prop-desc"
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Describe the architecture, surroundings, and guest experience (min 20 characters)..."
              className="w-full rounded-xl border border-sand-300 p-3 text-sm focus:border-pine-700 focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <span className="block text-xs font-semibold uppercase tracking-wider text-sand-700">
              Amenities
            </span>
            <div className="flex flex-wrap gap-2">
              {AMENITIES_LIST.map((amenity) => {
                const selected = form.amenities.includes(amenity);
                return (
                  <button
                    key={amenity}
                    type="button"
                    onClick={() => toggleAmenity(amenity)}
                    className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                      selected
                        ? 'border-pine-700 bg-pine-700 text-white'
                        : 'border-sand-300 bg-white text-sand-700 hover:bg-sand-100'
                    }`}
                  >
                    {amenity}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Multi-Image File Upload (Cloudinary) */}
          <div className="space-y-2">
            <span className="block text-xs font-semibold uppercase tracking-wider text-sand-700">
              Upload Property Photos (up to 6 images)
            </span>
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-sand-300 bg-sand-50 px-4 py-4 text-sm font-medium text-pine-700 transition hover:border-brand-400 hover:bg-brand-50/40">
              <ImagePlus className="h-4 w-4 text-brand-500" />
              <span>Choose JPEG, PNG, or WebP files</span>
              <input
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>

            {(existingImages.length > 0 || filePreviews.length > 0) && (
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                {existingImages.map((img, index) => (
                  <div key={`${img.url}-${index}`} className="relative h-20 overflow-hidden rounded-xl border border-sand-200">
                    <img src={img.url} alt="" className="h-full w-full object-cover" />
                    <button
                      type="button"
                      onClick={() =>
                        setExistingImages((prev) => prev.filter((_, i) => i !== index))
                      }
                      aria-label="Remove existing photo"
                      className="absolute right-1 top-1 rounded-full bg-sand-900/75 p-1 text-white"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
                {filePreviews.map((url, index) => (
                  <div key={url} className="relative h-20 overflow-hidden rounded-xl border border-brand-300">
                    <img src={url} alt="" className="h-full w-full object-cover" />
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedFiles((prev) => prev.filter((_, i) => i !== index))
                      }
                      aria-label="Remove selected file"
                      className="absolute right-1 top-1 rounded-full bg-sand-900/75 p-1 text-white"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Optional Image URLs */}
          <div className="space-y-1.5">
            <label
              htmlFor="prop-images"
              className="block text-xs font-semibold uppercase tracking-wider text-sand-700"
            >
              Or Add Image URLs (one per line)
            </label>
            <textarea
              id="prop-images"
              rows={2}
              placeholder="https://images.unsplash.com/..."
              value={form.imageUrlsText}
              onChange={(e) => setForm({ ...form, imageUrlsText: e.target.value })}
              className="w-full rounded-xl border border-sand-300 p-3 font-mono text-xs focus:border-pine-700 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={isSaving}>
              {editingId ? 'Save Changes' : 'Publish Property'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
