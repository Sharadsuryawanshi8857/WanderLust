import { env } from '../config/env.js';
import { getStripeClient, isStripeConfigured } from '../config/stripe.js';
import { Booking } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

async function markBookingPaid(bookingId, paymentIntentId = '') {
  const booking = await Booking.findById(bookingId);
  if (!booking) return null;

  booking.paymentStatus = 'paid';
  if (booking.status === 'pending') {
    booking.status = 'confirmed';
  }
  if (paymentIntentId) {
    booking.paymentIntentId = String(paymentIntentId);
  }
  await booking.save();
  return booking;
}

export const getPaymentConfig = asyncHandler(async (_req, res) => {
  sendSuccess(res, {
    message: 'Payment configuration fetched',
    data: {
      provider: 'stripe',
      mode: 'test',
      stripeConfigured: isStripeConfigured(),
    },
  });
});

export const createCheckoutSession = asyncHandler(async (req, res) => {
  const stripe = getStripeClient();
  if (!stripe) {
    throw new ApiError(
      503,
      'Stripe test mode is not configured. Add STRIPE_SECRET_KEY (sk_test_...) to backend/.env.'
    );
  }

  const { bookingId } = req.body;
  const booking = await Booking.findById(bookingId).populate(
    'property',
    'title location images'
  );

  if (!booking) {
    throw new ApiError(404, 'Booking not found');
  }

  if (booking.user.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'You can only pay for your own reservations.');
  }

  if (booking.status === 'cancelled') {
    throw new ApiError(400, 'Cannot pay for a cancelled booking.');
  }

  if (booking.paymentStatus === 'paid') {
    throw new ApiError(400, 'This booking has already been paid.');
  }

  const propertyTitle = booking.property?.title || 'Wanderlust Stay';
  const propertyImage = booking.property?.images?.[0]?.url;

  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    payment_method_types: ['card'],
    customer_email: req.user.email,
    line_items: [
      {
        price_data: {
          currency: 'usd',
          unit_amount: Math.round(booking.totalPrice * 100),
          product_data: {
            name: `${propertyTitle} (${booking.nights} night${booking.nights > 1 ? 's' : ''})`,
            description: `${booking.guests} guest${booking.guests > 1 ? 's' : ''} · Includes cleaning & service fees`,
            ...(propertyImage && { images: [propertyImage] }),
          },
        },
        quantity: 1,
      },
    ],
    metadata: {
      bookingId: booking._id.toString(),
      userId: req.user._id.toString(),
    },
    success_url: `${env.clientUrl}/bookings?payment=success&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${env.clientUrl}/bookings?payment=cancelled&bookingId=${booking._id.toString()}`,
  });

  sendSuccess(res, {
    message: 'Stripe Checkout session created',
    data: {
      sessionId: session.id,
      checkoutUrl: session.url,
    },
  });
});

export const verifyCheckoutSession = asyncHandler(async (req, res) => {
  const stripe = getStripeClient();
  if (!stripe) {
    throw new ApiError(
      503,
      'Stripe test mode is not configured on the server.'
    );
  }

  const { sessionId } = req.body;
  const session = await stripe.checkout.sessions.retrieve(sessionId);

  if (!session) {
    throw new ApiError(404, 'Stripe session not found.');
  }

  const bookingId = session.metadata?.bookingId;
  const ownerId = session.metadata?.userId;

  if (!bookingId || ownerId !== req.user._id.toString()) {
    throw new ApiError(403, 'Session does not belong to the authenticated user.');
  }

  if (session.payment_status !== 'paid') {
    throw new ApiError(400, 'Payment has not completed yet.');
  }

  await markBookingPaid(bookingId, session.payment_intent);

  const populated = await Booking.findById(bookingId)
    .populate('property', 'title location category images pricePerNight')
    .populate('user', 'name email');

  sendSuccess(res, {
    message: 'Payment verified and booking confirmed',
    data: { booking: populated },
  });
});

export const handleStripeWebhook = async (req, res) => {
  const stripe = getStripeClient();
  if (!stripe || !env.stripe.webhookSecret) {
    return res.status(503).json({
      success: false,
      message: 'Stripe webhook is not configured.',
    });
  }

  const signature = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      signature,
      env.stripe.webhookSecret
    );
  } catch (err) {
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    const bookingId = session.metadata?.bookingId;
    if (bookingId && session.payment_status === 'paid') {
      await markBookingPaid(bookingId, session.payment_intent);
    }
  }

  return res.json({ received: true });
};
