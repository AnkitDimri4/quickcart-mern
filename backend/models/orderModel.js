const mongoose = require("mongoose");
const { ORDER_STATUSES } = require("../utils/catalog");

const text = (maxLength) => ({
  type: String,
  required: [true, "Please fill in your whole address and phone number"],
  trim: true,
  maxLength: [maxLength, `Please keep each part of the address under ${maxLength + 1} characters`],
});
const money = { type: Number, required: true, default: 0, min: 0 };

const orderSchema = new mongoose.Schema(
  {
    shippingInfo: {
      address: text(300),
      city: text(100),
      state: { ...text(100), required: false }, // some countries have none
      country: text(100),
      // Text, not numbers: codes and phone numbers can start with 0 or +
      pinCode: {
        ...text(12),
        // India always has one, other places not
        required: [function () { return this.shippingInfo?.country === "IN"; }, "Please enter the PIN code"],
        match: [/^[A-Za-z0-9 -]{3,12}$/, "Please enter a valid PIN code"],
      },
      phoneNo: { ...text(16), match: [/^\+?[0-9 -]{7,16}$/, "Please enter a valid phone number"] },
    },
    // The name, price and picture are copied, so an old order still reads right after the
    // product changes
    orderItems: {
      type: [
        {
          name: { type: String, required: true },
          price: { type: Number, required: true, min: 0 },
          quantity: { type: Number, required: true, min: 1, validate: [Number.isInteger, "Quantity must be a whole number"] },
          image: { type: String, required: true },
          color: { type: String, trim: true, maxLength: 30 }, // only for a product that has colours
          size: { type: String, trim: true, maxLength: 12 }, // only for a product that has sizes
          product: { type: mongoose.Schema.ObjectId, ref: "Product", required: true },
        },
      ],
      validate: [(list) => list.length > 0, "An order needs at least one product"],
    },
    user: { type: mongoose.Schema.ObjectId, ref: "User", required: true },
    paymentInfo: {
      id: { type: String, required: true },
      status: { type: String, required: true },
    },
    paidAt: { type: Date, required: true },
    itemsPrice: money,
    taxPrice: money,
    shippingPrice: money,
    totalPrice: money,
    orderStatus: {
      type: String,
      required: true,
      enum: { values: ORDER_STATUSES, message: "{VALUE} isn't an order status" },
      default: "Processing",
    },
    // Whether what was bought has been taken out of the stock. Orders from before this was kept don't say.
    stockTaken: { type: Boolean, default: false },
    shippedAt: Date,
    deliveredAt: Date,
  },
  { timestamps: true }
);

orderSchema.index({ user: 1, createdAt: -1 }); // a customer's own orders, newest first
orderSchema.index({ orderStatus: 1, createdAt: -1 });
orderSchema.index({ "paymentInfo.id": 1 }, { unique: true }); // one payment, one order

module.exports = mongoose.model("Order", orderSchema);
