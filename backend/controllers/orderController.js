const Order = require("../models/orderModel");
const Product = require("../models/productModel");
const ErrorHander = require("../utils/errorhander");
const catchAsyncErrors = require("../middleware/catchAsyncErrors");
const { ORDER_STATUSES } = require("../utils/catalog");
const stripe = require("../utils/stripe");
const { totals, fromNotes } = require("../utils/checkout");

// Asks Stripe about a payment. The page can say anything, Stripe can't be talked into it.
const getPayment = async (id, user) => {
  if (!/^pi_\w+$/.test(id)) throw new ErrorHander("An order can only be saved once it's paid", 400);

  const payment = await stripe.paymentIntents.retrieve(id).catch((err) => {
    if (err.statusCode === 404) return null;
    throw err;
  });
  // The same answer for a missing payment and for somebody else's
  if (payment?.metadata.user !== user.id) throw new ErrorHander("We can't find this payment", 404);
  if (payment.status !== "succeeded") throw new ErrorHander("This payment hasn't gone through", 402);
  return payment;
};

// Takes what was bought out of the stock, once for every order, however often it's asked
const takeStock = async ({ _id, orderItems }) => {
  const { modifiedCount } = await Order.updateOne({ _id, stockTaken: { $ne: true } }, { $set: { stockTaken: true } });
  if (!modifiedCount) return;
  for (const { product, quantity } of orderItems) {
    const taken = await Product.updateOne({ _id: product, Stock: { $gte: quantity } }, { $inc: { Stock: -quantity } });
    // Two customers paid for the last one at the same moment
    if (!taken.modifiedCount) await Product.updateOne({ _id: product }, { $set: { Stock: 0 } });
  }
};

// Save the order for a payment. What was bought and what it cost are read from the payment, not from the page.
// Asking again with the same payment gives the same order.
exports.newOrder = catchAsyncErrors(async (req, res, next) => {
  const { shippingInfo, paymentInfo } = req.body;
  const { id, status, metadata, created } = await getPayment(String(paymentInfo?.id), req.user);
  const findOrder = () => Order.findOne({ "paymentInfo.id": id });

  let order = await findOrder();
  if (!order) {
    const orderItems = fromNotes(metadata);
    try {
      order = await Order.create({
        shippingInfo,
        orderItems,
        ...totals(orderItems),
        paymentInfo: { id, status },
        paidAt: created * 1000, // Stripe counts in seconds
        user: req.user._id,
      });
    } catch (err) {
      if (err.code !== 11000) throw err;
      order = await findOrder(); // two requests at the same moment, and the other one was first
    }
  }
  await takeStock(order);

  res.status(201).json({
    success: true,
    order,
  });
});

// get Single Order
exports.getSingleOrder = catchAsyncErrors(async (req, res, next) => {
  const order = await Order.findById(req.params.id).populate(
    "user",
    "name email"
  );

  if (!order) {
    return next(new ErrorHander("Order not found with this Id", 404));
  }

  // The same answer as for a missing order, so nobody can look for other people's
  const isOwner = order.user && order.user._id.equals(req.user._id);
  if (!isOwner && req.user.role !== "admin") {
    return next(new ErrorHander("Order not found with this Id", 404));
  }

  res.status(200).json({
    success: true,
    order,
  });
});

// get logged in user  Orders
exports.myOrders = catchAsyncErrors(async (req, res, next) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    orders,
  });
});

// get all Orders -- Admin
exports.getAllOrders = catchAsyncErrors(async (req, res, next) => {
  const orders = await Order.find().sort({ createdAt: -1 }).populate("user", "name email").lean();

  let totalAmount = 0;

  orders.forEach((order) => {
    totalAmount += order.totalPrice;
  });

  res.status(200).json({
    success: true,
    totalAmount,
    orders,
  });
});

// update Order Status -- Admin
exports.updateOrder = catchAsyncErrors(async (req, res, next) => {
  const order = await Order.findById(req.params.id);

  if (!order) {
    return next(new ErrorHander("Order not found with this Id", 404));
  }

  if (order.orderStatus === "Delivered") {
    return next(new ErrorHander("You have already delivered this order", 400));
  }

  // An order goes Processing, Shipped, Delivered, one step at a time
  const nextStatus = ORDER_STATUSES[ORDER_STATUSES.indexOf(order.orderStatus) + 1];
  if (req.body.status !== nextStatus) {
    return next(new ErrorHander(`The next step for this order is ${nextStatus}`, 400));
  }

  if (req.body.status === "Shipped") {
    await takeStock(order); // only does something for an order from before the stock went down at the till
    order.stockTaken = true;
    order.shippedAt = Date.now();
  }
  order.orderStatus = req.body.status;

  if (req.body.status === "Delivered") {
    order.deliveredAt = Date.now();
  }

  await order.save({ validateBeforeSave: false });

  res.status(200).json({
    success: true,
    order,
  });
});

// delete Order -- Admin
exports.deleteOrder = catchAsyncErrors(async (req, res, next) => {
  const order = await Order.findById(req.params.id);

  if (!order) {
    return next(new ErrorHander("Order not found with this Id", 404));
  }

  await order.deleteOne();
  // Nothing was sent yet, so it can be sold again
  if (order.stockTaken && order.orderStatus === "Processing") {
    for (const { product, quantity } of order.orderItems) {
      await Product.updateOne({ _id: product }, { $inc: { Stock: quantity } });
    }
  }

  res.status(200).json({
    success: true,
  });
});