"use strict";

module.exports = {
  routes: [
    {
      method: "POST",
      path: "/cart/add",
      handler: "cart.addItem",
      config: { auth: false },
    },
    {
      method: "POST",
      path: "/cart/remove",
      handler: "cart.removeItem",
      config: { auth: false },
    },
    {
      method: "POST",
      path: "/checkout",
      handler: "cart.checkout",
      config: { auth: false },
    },
    {
      method: "POST",
      path: "/checkout/payment",
      handler: "cart.payment",
      config: { auth: false },
    },
    {
      method: "POST",
      path: "/payment/webhook",
      handler: "cart.stripeWebhook",
      config: { auth: false },
    },
  ],
};
