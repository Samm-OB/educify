const Stripe = require('stripe');
require('dotenv').config();
const prisma = require('../config/prisma');

const stripeSecret = process.env.STRIPE_SECRET_KEY;
const currency = process.env.CURRENCY || 'USD';

let stripe = null;
if (stripeSecret) stripe = new Stripe(stripeSecret, { apiVersion: '2024-08-01' });

async function createPaymentIntent({ amount, currencyOverride, metadata = {} }) {
  const currencyToUse = currencyOverride || currency;
  
  // Use Stripe if configured
  if (stripe) {
    const pi = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100), // Stripe expects cents
      currency: currencyToUse.toLowerCase(),
      automatic_payment_methods: { enabled: true },
      metadata,
    });
    return { 
      mode: 'stripe', 
      clientSecret: pi.client_secret, 
      stripeId: pi.id, 
      amount, 
      currency: currencyToUse 
    };
  }

  // Fallback: no Stripe configured
  return { 
    mode: 'local', 
    clientSecret: `local_secret_${Date.now()}`, 
    stripeId: null, 
    amount, 
    currency: currencyToUse 
  };
}

async function markPaymentSucceeded(paymentId) {
  return prisma.payment.update({
    where: { id: paymentId },
    data: { status: 'SUCCEEDED' }
  });
}

module.exports = {
  createPaymentIntent,
  markPaymentSucceeded
};