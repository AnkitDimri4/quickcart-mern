const mongoose = require("mongoose");
const { ACCENTS, CATEGORIES } = require("../utils/catalog");

const imageSchema = new mongoose.Schema({
  public_id: { type: String, required: true },
  url: { type: String, required: true },
});

const reviewSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.ObjectId, ref: "User", required: true },
    name: { type: String, required: true, trim: true },
    rating: {
      type: Number,
      required: true,
      min: [1, "A rating is from 1 to 5"],
      max: [5, "A rating is from 1 to 5"],
    },
    comment: {
      type: String,
      required: [true, "Please write a comment"],
      trim: true,
      maxLength: [1000, "A review can be up to 1,000 characters"],
    },
    // The shop's answer, shown under the review
    answer: { type: String, trim: true, maxLength: [600, "An answer can be up to 600 characters"] },
    answeredAt: Date,
  },
  { timestamps: true }
);

const specSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true, maxLength: 40 },
    value: { type: String, required: true, trim: true, maxLength: 120 },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Please enter the product's name"],
      trim: true,
      maxLength: [120, "A name can be up to 120 characters"],
    },
    brand: {
      type: String,
      trim: true,
      maxLength: [60, "A brand can be up to 60 characters"],
      default: "",
    },
    description: {
      type: String,
      required: [true, "Please enter the product's description"],
      trim: true,
      maxLength: [4000, "A description can be up to 4,000 characters"],
    },
    // Short selling points, shown as a list
    highlights: {
      type: [{ type: String, trim: true, maxLength: 120 }],
      validate: [(list) => list.length <= 8, "Up to 8 highlights"],
    },
    // Facts shown as a table, such as { label: "Weight", value: "1.3 kg" }
    specs: {
      type: [specSchema],
      validate: [(list) => list.length <= 20, "Up to 20 specs"],
    },
    price: {
      type: Number,
      required: [true, "Please enter the product's price"],
      min: [0, "A price can't be below 0"],
      max: [99999999, "That price is too high"],
    },
    category: {
      type: String,
      required: [true, "Please choose the product's category"],
      enum: { values: CATEGORIES, message: "{VALUE} isn't one of the shop's categories" },
    },
    Stock: {
      type: Number,
      required: [true, "Please enter how many are in stock"],
      min: [0, "Stock can't be below 0"],
      max: [9999, "Stock can be up to 9,999"],
      validate: [Number.isInteger, "Stock must be a whole number"],
      default: 1,
    },
    // The price before an offer. The page shows it crossed out next to the price.
    oldPrice: {
      type: Number,
      min: [0, "A price can't be below 0"],
      max: [99999999, "That price is too high"],
      validate: {
        validator(oldPrice) {
          return oldPrice == null || oldPrice > this.price;
        },
        message: "The price before the offer has to be higher than the price now",
      },
    },
    // Colours to choose from. `picture` is the place in `images` of that colour's first picture.
    colors: {
      type: [
        new mongoose.Schema(
          {
            name: { type: String, required: true, trim: true, maxLength: 30 },
            hex: { type: String, required: true, match: [/^#[0-9a-f]{6}$/i, "A colour looks like #ff5c39"] },
            picture: { type: Number, default: 0, min: 0, max: 60 },
          },
          { _id: false }
        ),
      ],
      validate: [
        (list) => list.length <= 12 && new Set(list.map(({ name }) => name)).size === list.length,
        "Up to 12 colours, each listed once",
      ],
    },
    // Words people may search for that aren't in the name, such as "retro" or "travel"
    tags: {
      type: [{ type: String, trim: true, lowercase: true, maxLength: 30 }],
      validate: [(list) => list.length <= 15, "Up to 15 tags"],
    },
    // Sizes to choose from, such as "M" or "UK 9". Empty for a product that has only one.
    sizes: {
      type: [{ type: String, trim: true, maxLength: 12 }],
      validate: [
        (list) => list.length <= 15 && new Set(list).size === list.length,
        "Up to 15 sizes, each listed once",
      ],
    },
    // The colour the product is lit with, such as "#ff5c39"
    accent: {
      type: String,
      default() {
        return ACCENTS[this.category] || "#4a7dff";
      },
      match: [/^#[0-9a-f]{6}$/i, "A colour looks like #ff5c39"],
    },
    // Featured products come first on the home page
    featured: { type: Boolean, default: false },
    images: {
      type: [imageSchema],
      validate: [(list) => list.length > 0, "Please add at least one picture"],
    },
    // Pictures from all the way round, named 01.webp, 02.webp and so on in one folder of the site
    turn: {
      folder: { type: String, match: [/^\/[a-z0-9/-]+$/, "A folder looks like /shop/turn/camera"] },
      frames: { type: Number, min: 0, max: 72, default: 0 },
    },
    ratings: { type: Number, default: 0, min: 0, max: 5 },
    numOfReviews: { type: Number, default: 0, min: 0 },
    reviews: [reviewSchema],
    user: { type: mongoose.Schema.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

// What the shop's list sorts and filters by
productSchema.index({ featured: -1, createdAt: -1 });
productSchema.index({ category: 1, price: 1 });
productSchema.index({ price: 1 });
productSchema.index({ ratings: -1 });

// Keeps the average and the count right after any change to the reviews
productSchema.methods.updateRating = function () {
  const total = this.reviews.reduce((sum, review) => sum + review.rating, 0);
  this.numOfReviews = this.reviews.length;
  this.ratings = this.reviews.length ? Math.round((total / this.reviews.length) * 10) / 10 : 0;
};

module.exports = mongoose.model("Product", productSchema);
