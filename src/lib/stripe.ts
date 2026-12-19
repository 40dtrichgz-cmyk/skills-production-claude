import Stripe from 'stripe';

export function getStripeSecretKey(): string {
  return process.env['STRIPE_SECRET_KEY']?.trim() || '';
}

export function getStripeWebhookSecret(): string {
  return process.env['STRIPE_WEBHOOK_SECRET']?.trim() || '';
}

export function isStripeConfigured(): boolean {
  return Boolean(getStripeSecretKey());
}

export function isStripeWebhookConfigured(): boolean {
  return Boolean(getStripeSecretKey() && getStripeWebhookSecret());
}

let cachedStripe: Stripe | null = null;
let cachedKey = '';

export function getStripeClient(): Stripe | null {
  const key = getStripeSecretKey();
  if (!key) return null;
  if (!cachedStripe || cachedKey !== key) {
    cachedStripe = new Stripe(key);
    cachedKey = key;
  }
  return cachedStripe;
}
