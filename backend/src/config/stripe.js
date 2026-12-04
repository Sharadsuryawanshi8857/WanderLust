import Stripe from 'stripe';
import { env } from './env.js';

let stripeInstance = null;

export function isStripeConfigured() {
  return Boolean(env.stripe.secretKey && env.stripe.secretKey.startsWith('sk_'));
}

export function getStripeClient() {
  if (!isStripeConfigured()) {
    return null;
  }
  if (!stripeInstance) {
    stripeInstance = new Stripe(env.stripe.secretKey);
  }
  return stripeInstance;
}
