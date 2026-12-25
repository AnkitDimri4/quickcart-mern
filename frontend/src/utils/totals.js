// What an order costs: 18% GST, and free shipping over 1,000 rupees
export const FREE_OVER = 1000;

const totals = (items) => {
  const subtotal = items.reduce((sum, item) => sum + item.quantity * item.price, 0);
  const shippingCharges = subtotal > FREE_OVER ? 0 : 200;
  const tax = Math.round(subtotal * 18) / 100;
  return { subtotal, shippingCharges, tax, totalPrice: subtotal + tax + shippingCharges };
};

export default totals;
