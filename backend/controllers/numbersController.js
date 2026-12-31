const Order = require("../models/orderModel");
const Product = require("../models/productModel");
const User = require("../models/userModel");
const catchAsyncErrors = require("../middleware/catchAsyncErrors");

const DAYS = 30;
const NEARLY_GONE = 5;
const SHOWN = 5; // best sellers
const DAY = 24 * 60 * 60 * 1000;
// A new day starts at midnight in India, wherever the server stands
const INDIA = 5.5 * 60 * 60 * 1000;
const dayOf = (time) => new Date(Number(time) + INDIA).toISOString().slice(0, 10);

// What the back office shows at a glance -- Admin
exports.getNumbers = catchAsyncErrors(async (req, res, next) => {
  const today = Date.parse(dayOf(Date.now())) - INDIA;
  const start = today - (2 * DAYS - 1) * DAY;
  const waiting = { orderStatus: "Processing" };
  const low = { Stock: { $lte: NEARLY_GONE } };

  const [recent, toPack, first, onTheWay, nearlyGone, nearlyGoneCount, products, people] = await Promise.all([
    Order.find({ createdAt: { $gte: new Date(start) } }).select("createdAt totalPrice orderItems").lean(),
    Order.countDocuments(waiting),
    Order.find(waiting).sort({ createdAt: 1 }).limit(4).select("createdAt orderItems shippingInfo.city orderStatus totalPrice").populate("user", "name").lean(),
    Order.countDocuments({ orderStatus: "Shipped" }),
    Product.find(low).sort({ Stock: 1, name: 1 }).limit(200).select("name images Stock").lean(),
    Product.countDocuments(low),
    Product.countDocuments(),
    User.countDocuments(),
  ]);

  // Every day has a place, also one without orders: the 30 days before, then the last 30
  const days = Array.from({ length: 2 * DAYS }, (_, i) => ({ day: dayOf(start + i * DAY), sum: 0, orders: 0 }));
  const byDay = new Map(days.map((day) => [day.day, day]));
  const sold = new Map();

  for (const { createdAt, totalPrice, orderItems } of recent) {
    const day = byDay.get(dayOf(createdAt));
    if (!day) continue;
    day.sum += totalPrice;
    day.orders += 1;
    if (createdAt < today - (DAYS - 1) * DAY) continue;

    for (const { product, name, image, price, quantity } of orderItems) {
      const id = String(product);
      const line = sold.get(id) || { product: id, name, image, sold: 0, sum: 0 };
      line.sold += quantity;
      line.sum += price * quantity;
      sold.set(id, line);
    }
  }

  // The five that sold most often, and the five that brought in the most
  const lines = [...sold.values()];
  const best = new Set([
    ...lines.sort((a, b) => b.sold - a.sold || b.sum - a.sum).slice(0, SHOWN),
    ...lines.sort((a, b) => b.sum - a.sum).slice(0, SHOWN),
  ]);
  const left = await Product.find({ _id: { $in: [...best].map(({ product }) => product) } }).select("Stock").lean();
  const stock = new Map(left.map(({ _id, Stock }) => [String(_id), Stock]));

  // What people are waiting for comes first: things that sell, and run out soonest
  const soon = nearlyGone
    .map(({ _id, name, images, Stock }) => ({ _id, name, image: images[0]?.url, Stock, sold: sold.get(String(_id))?.sold || 0 }))
    .sort((a, b) => a.Stock / a.sold - b.Stock / b.sold || b.sold - a.sold || a.Stock - b.Stock);

  res.status(200).json({
    success: true,
    days,
    best: [...best].map((line) => ({ ...line, Stock: stock.get(line.product) ?? null })), // null: no longer in the shop
    toPack,
    first,
    onTheWay,
    nearlyGone: soon.slice(0, 8),
    nearlyGoneCount,
    products,
    people,
  });
});
