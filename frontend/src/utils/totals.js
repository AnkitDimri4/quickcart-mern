// What an order costs: 18% GST, and free shipping over 1,000 rupees. This is what the page shows. The server works out
// the same sums itself and charges those (backend/utils/checkout.js), so change both together.
export const FREE_OVER = 1000;

const totals = (items) => {
  const subtotal = items.reduce((sum, item) => sum + item.quantity * item.price, 0);
  const shippingCharges = subtotal > FREE_OVER ? 0 : 200;
  const tax = Math.round(subtotal * 18) / 100;
  return { subtotal, shippingCharges, tax, totalPrice: subtotal + tax + shippingCharges };
};

export default totals;
