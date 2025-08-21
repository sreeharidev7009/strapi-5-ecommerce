"use strict";

const Stripe = require("stripe");
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2022-11-15",
});

module.exports = {
  // Stripe PaymentIntent
  async createStripePayment(amount, currency = "INR", cartId) {
    return await stripe.paymentIntents.create({
      amount,
      currency,
      metadata: { cartId },
    });
  },

  // Razorpay Order
  async createRazorpayPayment(amount, currency = "INR", cartId) {
    const Razorpay = require("razorpay");
    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });

    return await razorpay.orders.create({
      amount,
      currency,
      receipt: `cart_${cartId}`,
      payment_capture: 1,
    });
  },
};
