import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  AlertCircle,
  CalendarX2,
  CheckCircle2,
  CreditCard,
  Star,
} from 'lucide-react';
import { Button, Card } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { useStays } from '@/context/StayContext';
import { bookingService } from '@/services/bookingService';
import { paymentService } from '@/services/paymentService';
import {
  calculateNights,
  datesOverlap,
  formatCurrency,
  formatDate,
} from '@/utils/formatters';

export function BookingWidget({ property }) {
  const { isAuthenticated } = useAuth();
  const { createBooking } = useStays();
  const navigate = useNavigate();

  const today = new Date().toISOString().split('T')[0];
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guests, setGuests] = useState(1);
  const [bookedRanges, setBookedRanges] = useState([]);
  const [stripeConfigured, setStripeConfigured] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadWidgetData() {
      if (!property?.id) return;
      try {
        const [availability, payConfig] = await Promise.all([
          bookingService.getAvailability(property.id),
          paymentService.getConfig().catch(() => ({ stripeConfigured: false })),
        ]);
        if (active) {
          setBookedRanges(
            (availability.bookedRanges || []).map((r) => ({
              checkIn: String(r.checkIn).slice(0, 10),
              checkOut: String(r.checkOut).slice(0, 10),
            }))
          );
          setStripeConfigured(Boolean(payConfig?.stripeConfigured));
        }
      } catch {
        // Availability falls back gracefully if property is offline sample
      }
    }
    loadWidgetData();
    return () => {
      active = false;
    };
  }, [property?.id]);

  const nights = calculateNights(checkIn, checkOut);
  const available =
    nights > 0
      ? !bookedRanges.some((r) =>
          datesOverlap(checkIn, checkOut, r.checkIn, r.checkOut)
        )
      : true;

  const subtotal = nights * property.pricePerNight;
  const cleaningFee = nights > 0 ? 35 : 0;
  const serviceFee = nights > 0 ? Math.round(subtotal * 0.08) : 0;
  const total = subtotal + cleaningFee + serviceFee;

  const handleReserve = async (e) => {
    e.preventDefault();

    if (!isAuthenticated) {
      toast('Please log in to complete your reservation.', { icon: '🔑' });
      navigate('/login');
      return;
    }

    if (nights <= 0) {
      toast.error('Please select valid check-in and check-out dates.');
      return;
    }

    if (!available) {
      toast.error('Those dates are already reserved. Please pick other dates.');
      return;
    }

    setIsSubmitting(true);
    try {
      const booking = await createBooking({
        propertyId: property.id,
        checkIn,
        checkOut,
        guests,
        awaitingPayment: stripeConfigured,
      });

      if (stripeConfigured) {
        const { checkoutUrl } = await paymentService.createCheckoutSession(
          booking.id
        );
        window.location.href = checkoutUrl;
        return;
      }

      toast.success('Reservation created! View it under My Bookings.');
      navigate('/bookings');
    } catch (err) {
      toast.error(err.message || 'Unable to reserve stay.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="sticky top-24 space-y-5 shadow-floating">
      <div className="flex items-baseline justify-between">
        <p className="text-2xl font-bold text-sand-900 tabular-nums">
          {formatCurrency(property.pricePerNight)}
          <span className="text-sm font-normal text-sand-500"> / night</span>
        </p>
        <div className="flex items-center gap-1 text-sm font-semibold text-sand-900 tabular-nums">
          <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
          <span>{property.rating > 0 ? property.rating.toFixed(2) : 'New'}</span>
          <span className="text-sand-400">·</span>
          <span className="font-normal text-sand-500">
            {property.reviewCount} review{property.reviewCount === 1 ? '' : 's'}
          </span>
        </div>
      </div>

      <form onSubmit={handleReserve} className="space-y-4">
        <div className="grid grid-cols-2 overflow-hidden rounded-2xl border border-sand-300 bg-white">
          <div className="border-r border-sand-200 p-3">
            <label
              htmlFor="booking-checkin"
              className="block text-[10px] font-bold uppercase tracking-wider text-sand-700"
            >
              Check-in
            </label>
            <input
              id="booking-checkin"
              type="date"
              min={today}
              value={checkIn}
              onChange={(e) => {
                setCheckIn(e.target.value);
                if (checkOut && e.target.value >= checkOut) setCheckOut('');
              }}
              className="mt-1 w-full text-xs font-medium text-sand-900 focus:outline-none"
            />
          </div>
          <div className="p-3">
            <label
              htmlFor="booking-checkout"
              className="block text-[10px] font-bold uppercase tracking-wider text-sand-700"
            >
              Check-out
            </label>
            <input
              id="booking-checkout"
              type="date"
              min={checkIn || today}
              value={checkOut}
              onChange={(e) => setCheckOut(e.target.value)}
              className="mt-1 w-full text-xs font-medium text-sand-900 focus:outline-none"
            />
          </div>
          <div className="col-span-2 border-t border-sand-200 p-3">
            <label
              htmlFor="booking-guests"
              className="block text-[10px] font-bold uppercase tracking-wider text-sand-700"
            >
              Guests (max {property.maxGuests})
            </label>
            <select
              id="booking-guests"
              value={guests}
              onChange={(e) => setGuests(Number(e.target.value))}
              className="mt-1 w-full bg-transparent text-sm font-medium text-sand-900 focus:outline-none"
            >
              {Array.from({ length: property.maxGuests }, (_, i) => i + 1).map(
                (num) => (
                  <option key={num} value={num}>
                    {num} {num === 1 ? 'guest' : 'guests'}
                  </option>
                )
              )}
            </select>
          </div>
        </div>

        {/* Live Availability Indicator */}
        {nights > 0 && (
          <div
            className={`flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium ${
              available
                ? 'bg-emerald-50 text-status-success'
                : 'bg-rose-50 text-status-danger'
            }`}
          >
            {available ? (
              <>
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                Dates available for {nights} night{nights > 1 ? 's' : ''}
              </>
            ) : (
              <>
                <AlertCircle className="h-4 w-4 shrink-0" />
                Unavailable — overlaps with an existing booking
              </>
            )}
          </div>
        )}

        <Button
          type="submit"
          size="lg"
          className="w-full"
          isLoading={isSubmitting}
          leftIcon={stripeConfigured ? <CreditCard className="h-4 w-4" /> : undefined}
          disabled={nights > 0 && !available}
        >
          {nights > 0
            ? `${stripeConfigured ? 'Proceed to Checkout' : 'Reserve'} · ${formatCurrency(total)}`
            : 'Select dates to book'}
        </Button>

        <p className="text-center text-[11px] text-sand-500">
          {stripeConfigured
            ? 'Secured by Stripe Test Checkout'
            : 'Add STRIPE_SECRET_KEY in backend/.env to enable Stripe test checkout'}
        </p>
      </form>

      {nights > 0 && (
        <div className="space-y-2.5 border-t border-sand-100 pt-4 text-sm">
          <div className="flex justify-between text-sand-700 tabular-nums">
            <span>
              {formatCurrency(property.pricePerNight)} × {nights} night
              {nights > 1 ? 's' : ''}
            </span>
            <span>{formatCurrency(subtotal)}</span>
          </div>
          <div className="flex justify-between text-sand-700 tabular-nums">
            <span>Cleaning fee</span>
            <span>{formatCurrency(cleaningFee)}</span>
          </div>
          <div className="flex justify-between text-sand-700 tabular-nums">
            <span>Wanderlust service fee (8%)</span>
            <span>{formatCurrency(serviceFee)}</span>
          </div>
          <div className="flex justify-between border-t border-sand-200 pt-3 text-base font-bold text-sand-900 tabular-nums">
            <span>Total</span>
            <span>{formatCurrency(total)}</span>
          </div>
        </div>
      )}

      {/* Existing Reserved Dates */}
      {bookedRanges.length > 0 && (
        <div className="space-y-1.5 border-t border-sand-100 pt-3">
          <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-sand-500">
            <CalendarX2 className="h-3.5 w-3.5 text-brand-500" />
            Upcoming reserved dates
          </p>
          <ul className="space-y-1 text-xs text-sand-600">
            {bookedRanges.slice(0, 4).map((range, idx) => (
              <li key={`${range.checkIn}-${idx}`}>
                {formatDate(range.checkIn)} → {formatDate(range.checkOut)}
              </li>
            ))}
          </ul>
        </div>
      )}
    </Card>
  );
}
