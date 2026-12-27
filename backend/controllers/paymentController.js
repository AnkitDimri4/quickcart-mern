const catchAsyncErrors = require("../middleware/catchAsyncErrors");
const ErrorHander = require("../utils/errorhander");
const Order = require("../models/orderModel");
const stripe = require("../utils/stripe");
const { totals, readBasket, toNotes } = require("../utils/checkout");

// Start a payment. The server works out the price itself. `amount` is only what the page showed, in paise: if the two
// are different, a price has changed since it went into the basket, and nobody should pay a price they didn't see.
exports.processPayment = catchAsyncErrors(async (req, res, next) => {
  const { items, shippingInfo, amount } = req.body;
  const orderItems = await readBasket(items);
  const price = totals(orderItems);
  const paise = Math.round(price.totalPrice * 100);

  if (amount !== paise) {
    return next(new ErrorHander("A price in your basket has changed. Have a look before you pay.", 409));
  }

  // Everything the order needs is checked now, so it can't fail after the money is paid
  await new Order({
    shippingInfo,
    orderItems,
    ...price,
    paymentInfo: { id: "to come", status: "to come" },
    paidAt: Date.now(),
    user: req.user._id,
  }).validate();

  const payment = await stripe.paymentIntents.create({
    amount: paise,
    currency: "inr",
    metadata: { company: "Ecommerce", user: req.user.id, ...toNotes(orderItems) },
  });

  res.status(200).json({ success: true, client_secret: payment.client_secret });
});

exports.sendStripeApiKey = catchAsyncErrors(async (req, res, next) => {
  res.status(200).json({ stripeApiKey: process.env.STRIPE_API_KEY });
});