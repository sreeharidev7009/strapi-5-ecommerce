module.exports = {
  async beforeCreate(event) {
    const { data } = event;

    // Generate unique order number
    // Example: ORD-20250826-48372
    const date = new Date();
    const yyyymmdd = date.toISOString().slice(0,10).replace(/-/g, "");
    const random = Math.floor(10000 + Math.random() * 90000); // 5-digit random
    const orderNumber = `ORD-${yyyymmdd}-${random}`;

    data.orderNumber = orderNumber;
  },
};
