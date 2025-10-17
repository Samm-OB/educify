const prisma = require('../config/prisma');
const { createPaymentIntent } = require('../services/paymentsService');

const currency = process.env.CURRENCY || 'USD';

// Helper: compute cart subtotal
function computeSubtotal(items) {
  return items.reduce((s, it) => s + (Number(it.price) || 0), 0);
}

// POST /api/checkout/apply-promo
exports.applyPromo = async (req, res) => {
  try {
    const { code } = req.body;
    if (!code) return res.status(400).json({ error: 'Promo code required' });

    const promo = await prisma.promoCode.findUnique({ 
      where: { code } 
    });
    
    if (!promo || !promo.active) {
      return res.status(404).json({ error: 'Promo code not found or inactive' });
    }
    
    if (promo.expiresAt && promo.expiresAt < new Date()) {
      return res.status(400).json({ error: 'Promo code expired' });
    }
    
    if (promo.maxUses && promo.uses >= promo.maxUses) {
      return res.status(400).json({ error: 'Promo code usage limit reached' });
    }

    res.json({ 
      promo: { 
        code: promo.code, 
        type: promo.type, 
        value: promo.value, 
        minOrderValue: promo.minOrderValue 
      } 
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

// POST /api/checkout
exports.checkout = async (req, res) => {
  try {
    const userId = req.user.id;

    // find cart
    const cart = await prisma.cart.findUnique({ 
      where: { user_id: userId } 
    });
    
    if (!cart || !cart.items || cart.items.length === 0) {
      return res.status(400).json({ error: 'Cart is empty' });
    }

    const items = cart.items;
    const subtotal = computeSubtotal(items);

    // optional promo
    const { promoCode } = req.body;
    let promo = null;
    let discount = 0;
    
    if (promoCode) {
      promo = await prisma.promoCode.findUnique({ 
        where: { code: promoCode } 
      });
      
      if (!promo || !promo.active) {
        return res.status(400).json({ error: 'Invalid promo' });
      }
      
      if (promo.expiresAt && promo.expiresAt < new Date()) {
        return res.status(400).json({ error: 'Promo expired' });
      }
      
      if (promo.minOrderValue && subtotal < promo.minOrderValue) {
        return res.status(400).json({ 
          error: `Minimum order value is ${promo.minOrderValue}` 
        });
      }
      
      if (promo.maxUses && promo.uses >= promo.maxUses) {
        return res.status(400).json({ error: 'Promo no uses left' });
      }
      
      // compute discount
      if (promo.type === 'PERCENTAGE') {
        discount = (subtotal * promo.value) / 100;
      } else {
        discount = promo.value;
      }
    }

    // taxes or fees (simple example: 5% service fee)
    const serviceFeeRate = 0.05;
    const serviceFee = subtotal * serviceFeeRate;

    let total = subtotal + serviceFee - discount;
    if (total < 0) total = 0;

    // create Payment row with status PENDING
    const payment = await prisma.payment.create({
      data: {
        userId: userId,
        amount: total,
        currency,
        status: 'PENDING',
        promoCodeId: promo ? promo.id : null
      }
    });

    // create payment intent (Stripe or local)
    const pi = await createPaymentIntent({ 
      amount: total, 
      currencyOverride: currency, 
      metadata: { paymentId: payment.id } 
    });

    // return a payment summary and client secret for front-end
    res.json({
      paymentId: payment.id,
      summary: {
        subtotal,
        serviceFee,
        discount,
        total,
        currency
      },
      paymentIntent: pi
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};