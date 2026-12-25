const mongoose = require("mongoose");

// A hand-picked group of products with a page of its own, such as "Weekend away".
// A category says what a product is; a collection says why these belong together.
const collectionSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Please enter the collection's name"],
      trim: true,
      maxLength: [60, "A name can be up to 60 characters"],
    },
    // The page's address: /collections/weekend-away
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxLength: 60,
      match: [/^[a-z0-9]+(-[a-z0-9]+)*$/, "An address uses small letters, numbers and dashes"],
    },
    line: { type: String, trim: true, maxLength: [120, "The short line can be up to 120 characters"], default: "" },
    story: { type: String, trim: true, maxLength: [1000, "The story can be up to 1,000 characters"], default: "" },
    accent: { type: String, default: "#4a7dff", match: [/^#[0-9a-f]{6}$/i, "A colour looks like #ff5c39"] },
    // Shown in this order; the first ones make up the cover
    products: {
      type: [{ type: mongoose.Schema.ObjectId, ref: "Product" }],
      validate: [
        (list) => list.length <= 40 && new Set(list.map(String)).size === list.length,
        "Up to 40 products, each once",
      ],
    },
    // Smaller numbers come first
    position: { type: Number, default: 100, min: 0, max: 9999 },
    hidden: { type: Boolean, default: false },
  },
  { timestamps: true }
);

collectionSchema.index({ hidden: 1, position: 1 });

module.exports = mongoose.model("Collection", collectionSchema);
