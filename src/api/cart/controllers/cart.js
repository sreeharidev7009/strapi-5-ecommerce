'use strict';

const Stripe = require('stripe');
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

module.exports = {
  // Add item to cart
  async addItem(ctx) {
    const { userId, productId, quantity, price } = ctx.request.body;
    if (!userId || !productId || !quantity || !price) {
      return ctx.badRequest("Missing required fields");
    }

    const prodId = typeof productId === 'object' ? productId.id : productId;

    let cart = await strapi.db.query('api::cart.cart').findOne({
      where: { user: userId },
      populate: { items: { populate: ['products'] } },
    });

    const newItem = { quantity, price, products: [prodId] };

    if (!cart) {
      cart = await strapi.db.query('api::cart.cart').create({
        data: { user: userId, items: [newItem] },
      });
    } else {
      cart.items.push(newItem);

      const updatedItems = cart.items.map(item => ({
        quantity: item.quantity,
        price: item.price,
        products: item.products.map(p => (typeof p === 'object' ? p.id : p)),
      }));

      await strapi.db.query('api::cart.cart').update({
        where: { id: cart.id },
        data: { items: updatedItems },
      });
    }

    ctx.body = { message: 'Item added to cart', cart };
  },

  // Remove item from cart
  async removeItem(ctx) {
    const { cartId, itemIndex } = ctx.request.body;
    if (!cartId || itemIndex === undefined) return ctx.badRequest("Missing required fields");

    const cart = await strapi.db.query('api::cart.cart').findOne({
      where: { id: cartId },
      populate: { items: true },
    });

    if (!cart) return ctx.notFound("Cart not found");

    cart.items.splice(itemIndex, 1);

    await strapi.db.query('api::cart.cart').update({
      where: { id: cart.id },
      data: { items: cart.items },
    });

    ctx.body = { message: 'Item removed', cart };
  },

  // Checkout validation
  async checkout(ctx) {
    const { cartId } = ctx.request.body;
    if (!cartId) return ctx.badRequest("cartId is required");

    const cart = await strapi.db.query('api::cart.cart').findOne({
      where: { id: cartId },
      populate: { items: { populate: ['products'] } },
    });

    if (!cart) return ctx.notFound("Cart not found");
    for (const item of cart.items) {
      if (item.quantity <= 0) return ctx.badRequest("Invalid item quantity");
    }

    ctx.body = { message: 'Checkout validation passed', cart };
  },

  // Payment (integration entry)
  async payment(ctx) {
    const { cartId, paymentMethod } = ctx.request.body;
    if (!cartId || !paymentMethod) return ctx.badRequest("Missing fields");

    const cart = await strapi.db.query('api::cart.cart').findOne({
      where: { id: cartId },
      populate: { items: { populate: ['products'] } },
    });

    if (!cart) return ctx.notFound("Cart not found");

    // Calculate total
    const totalAmount = cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0);

    let paymentResponse;
    if (paymentMethod === 'stripe') {
      paymentResponse = await strapi
        .service('api::cart.payment')
        .createStripePayment(totalAmount * 100, 'INR', cartId);
    } else if (paymentMethod === 'razorpay') {
      paymentResponse = await strapi
        .service('api::cart.payment')
        .createRazorpayPayment(totalAmount * 100, 'INR', cartId);
    } else {
      return ctx.badRequest("Unsupported payment method");
    }

    ctx.body = { message: 'Payment initiated', cart, paymentResponse };
  },

  // Stripe Webhook
  async stripeWebhook(ctx) {
    const payload = ctx.request.body;
    const sig = ctx.request.headers['stripe-signature'];

    let event;
    try {
      event = stripe.webhooks.constructEvent(payload, sig, process.env.STRIPE_WEBHOOK_SECRET);
    } catch (err) {
      return ctx.badRequest(`Webhook error: ${err.message}`);
    }

    if (event.type === 'payment_intent.succeeded') {
      const paymentIntent = event.data.object;
      const cartId = paymentIntent.metadata.cartId;

      await strapi.db.query('api::cart.cart').update({
        where: { id: cartId },
        data: { status: 'paid' },
      });
    }

    ctx.body = { received: true };
  },
};
