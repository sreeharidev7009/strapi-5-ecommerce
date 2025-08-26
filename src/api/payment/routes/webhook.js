module.exports = {
  routes: [
    {
      method: "POST",
      path: "/payment/webhook",
      handler: "payment.handleWebhook", // ✅ use payment not webhook
      config: {
        auth: false,
        bodyParser: {
          enabled: false,
        },
      },
    },
  ],
};
