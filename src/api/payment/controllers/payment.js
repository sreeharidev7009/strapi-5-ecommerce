"use strict";

const Stripe = require("stripe");
// @ts-ignore
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

module.exports = {
  async create(ctx) {
    // existing payment create logic
  },

  async handleWebhook(ctx) {
    const sig = ctx.request.headers["stripe-signature"];
    const rawBody = ctx.request.body instanceof Buffer 
      ? ctx.request.body 
      : ctx.request.rawBody;

    try {
      const event = stripe.webhooks.constructEvent(
        rawBody,
        sig,
        process.env.STRIPE_WEBHOOK_SECRET
      );

      // Handle events...
      ctx.send({ received: true });
    } catch (err) {
      ctx.throw(400, `Webhook Error: ${err.message}`);
    }
  },
};
