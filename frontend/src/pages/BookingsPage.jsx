import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Calendar, CreditCard, MapPin, Users } from 'lucide-react';
import { Badge, Button, Card, Skeleton } from '@/components/ui';
import { useStays } from '@/context/StayContext';
import { paymentService } from '@/services/paymentService';
import { formatCurrency, formatDate } from '@/utils/formatters';

const STATUS_BADGE = {
  confirmed: 'success',
  pending: 'warning',
  completed: 'pine',
  cancelled: 'danger',
};

const PAYMENT_BADGE = {
  paid: 'success',
  unpaid: 'warning',
  refunded: 'sand',
};

export default function BookingsPage() {
  const {
    bookings,
    bookingsLoading,
    fetchMyBookings,
    properties,
    cancelBooking,
  } = useStays();
  const [searchParams, setSearchParams] = useSearchParams();
  const [filter, setFilter] = useState('all');
  const [cancellingId, setCancellingId] = useState(null);
  const [payingId, setPayingId] = useState(null);

  useEffect(() => {
    const paymentStatus = searchParams.get('payment');
    const sessionId = searchParams.get('session_id');

    async function handlePaymentReturn() {
      if (paymentStatus === 'success' && sessionId) {
        try {
          await paymentService.verifySession(sessionId);
          toast.success('Payment verified! Your stay is confirmed.');
          await fetchMyBookings();
        } catch (err) {
          toast.error(err.message || 'Could not verify Stripe payment.');
        } finally {
          setSearchParams({}, { replace: true });
        }
      } else if (paymentStatus === 'cancelled') {
        toast('Checkout cancelled. You can complete payment anytime below.', {
          icon: '💳',
        });
        setSearchParams({}, { replace: true });
      }
    }

    handlePaymentReturn();
  }, [searchParams, setSearchParams, fetchMyBookings]);

  useEffect(() => {
    fetchMyBookings();
  }, [fetchMyBookings]);

  const filteredBookings = bookings.filter((b) =>
    filter === 'all' ? true : b.status === filter
  );

  const handleCancel = async (bookingId) => {
    setCancellingId(bookingId);
    try {
      await cancelBooking(bookingId);
      toast.success('Reservation cancelled.');
    } catch (err) {
      toast.error(err.message || 'Could not cancel booking.');
    } finally {
      setCancellingId(null);
    }
  };

  const handlePayNow = async (bookingId) => {
    setPayingId(bookingId);
    try {
      const { checkoutUrl } = await paymentService.createCheckoutSession(
        bookingId
      );
      window.location.href = checkoutUrl;
    } catch (err) {
      toast.error(err.message || 'Unable to start Stripe checkout.');
      setPayingId(null);
    }
  };

  return (
    <div className="container-app space-y-8 py-8 sm:py-10">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-semibold text-pine-900 sm:text-4xl">
            My Bookings
          </h1>
          <p className="mt-1 text-sm text-sand-500">
            Track upcoming getaways, payments, past stays, and eligible cancellations.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {['all', 'confirmed', 'pending', 'completed', 'cancelled'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition ${
                filter === tab
                  ? 'bg-pine-700 text-white'
                  : 'border border-sand-200 bg-white text-sand-700 hover:bg-sand-100'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {bookingsLoading ? (
        <div className="space-y-4">
          {[1, 2].map((item) => (
            <Skeleton key={item} className="h-44 w-full rounded-2xl" />
          ))}
        </div>
      ) : filteredBookings.length > 0 ? (
        <div className="space-y-4">
          {filteredBookings.map((booking) => {
            const property =
              booking.property ||
              properties.find((p) => p.id === booking.propertyId);
            const canCancel =
              (booking.status === 'confirmed' || booking.status === 'pending') &&
              new Date(booking.checkIn) > new Date();
            const canPay =
              booking.paymentStatus === 'unpaid' &&
              booking.status !== 'cancelled' &&
              booking.status !== 'completed';

            return (
              <Card
                key={booking.id}
                padding="none"
                className="overflow-hidden sm:flex"
              >
                {property && (
                  <Link
                    to={`/properties/${property.id}`}
                    className="block h-48 shrink-0 sm:h-auto sm:w-56"
                  >
                    <img
                      src={property.images?.[0]}
                      alt={property.title}
                      className="h-full w-full object-cover"
                    />
                  </Link>
                )}

                <div className="flex flex-1 flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge
                        variant={STATUS_BADGE[booking.status] || 'sand'}
                        className="capitalize"
                      >
                        {booking.status}
                      </Badge>
                      <Badge
                        variant={PAYMENT_BADGE[booking.paymentStatus] || 'sand'}
                        className="capitalize"
                      >
                        {booking.paymentStatus || 'unpaid'}
                      </Badge>
                      <span className="text-xs text-sand-500">
                        Booked {formatDate(booking.createdAt)}
                      </span>
                    </div>

                    <Link
                      to={property ? `/properties/${property.id}` : '/listings'}
                      className="block font-display text-xl font-semibold text-pine-900 hover:text-brand-600"
                    >
                      {property?.title || 'Unavailable Property'}
                    </Link>

                    {property && (
                      <p className="inline-flex items-center gap-1.5 text-xs text-sand-500">
                        <MapPin className="h-3.5 w-3.5 text-brand-500" />
                        {property.location}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-4 pt-1 text-sm text-sand-700">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-4 w-4 text-pine-700" />
                        {formatDate(booking.checkIn)} → {formatDate(booking.checkOut)} (
                        {booking.nights} night{booking.nights > 1 ? 's' : ''})
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Users className="h-4 w-4 text-pine-700" />
                        {booking.guests} guest{booking.guests > 1 ? 's' : ''}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-row items-center justify-between gap-4 border-t border-sand-100 pt-3 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
                    <div className="sm:text-right">
                      <p className="text-xs text-sand-500">Total</p>
                      <p className="text-xl font-bold text-sand-900 tabular-nums">
                        {formatCurrency(booking.totalPrice)}
                      </p>
                    </div>

                    <div className="flex flex-wrap justify-end gap-2">
                      {canPay && (
                        <Button
                          size="sm"
                          leftIcon={<CreditCard className="h-3.5 w-3.5" />}
                          isLoading={payingId === booking.id}
                          onClick={() => handlePayNow(booking.id)}
                        >
                          Pay Now
                        </Button>
                      )}
                      {property && (
                        <Link to={`/properties/${property.id}`}>
                          <Button variant="outline" size="sm">
                            View Stay
                          </Button>
                        </Link>
                      )}
                      {canCancel && (
                        <Button
                          variant="danger"
                          size="sm"
                          isLoading={cancellingId === booking.id}
                          onClick={() => handleCancel(booking.id)}
                        >
                          Cancel
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card className="py-14 text-center">
          <h2 className="font-display text-2xl font-semibold text-pine-900">
            No bookings in this view
          </h2>
          <p className="mt-2 text-sm text-sand-500">
            Ready to plan your next coastal escape or mountain retreat?
          </p>
          <Link to="/listings">
            <Button className="mt-5">Browse Stays</Button>
          </Link>
        </Card>
      )}
    </div>
  );
}
