// Sample products, so a new, empty database still gives visitors a shop to look around.
// They go in once: only when there are no products and no accounts yet. A shop someone has
// started using is never touched, even if every product in it was deleted.
const mongoose = require("mongoose");
const Product = require("./models/productModel");
const User = require("./models/userModel");

// Name, category, price in rupees, stock, picture in samples/, description.
// The shop's price filter starts at 0 to 25,000, so a dearer product wouldn't be listed.
const SAMPLES = [
  ["Everyday Laptop 14", "Laptop", 24999, 8, "laptop-silver", "A light 14-inch laptop for study, office work and video calls."],
  ["Trail Runner Shoes", "Footwear", 2499, 25, "shoe-runner", "Cushioned running shoes with a sole that grips on wet paths."],
  ["Classic White Tee", "Tops", 499, 60, "shirt-white", "A soft cotton T-shirt with a regular fit, for every day."],
  ["Pocket Phone 5G", "SmartPhones", 15999, 14, "phone-black", "A 5G phone with a bright screen and a battery that lasts the day."],
  ["Classic Film Camera", "Camera", 12999, 5, "camera-classic", "A simple camera with a warm look, good for a first try at photography."],
  ["Slim Chinos", "Bottom", 1299, 30, "trousers-chino", "Stretch cotton chinos that work at the office and after it."],
  ["Olive Field Jacket", "Attire", 2999, 12, "jacket-olive", "A light jacket with two deep pockets, for cool evenings."],
  ["Student Laptop 11", "Laptop", 18999, 10, "laptop-blue", "A small, tough laptop that fits in any school bag."],
  ["City Walkers", "Footwear", 1899, 22, "shoe-walker", "Easy slip-on shoes for long days on your feet."],
  ["Teal Cotton Tee", "Tops", 599, 45, "shirt-teal", "The everyday T-shirt in a fresh teal."],
  ["Mini Phone", "SmartPhones", 9999, 18, "phone-green", "A compact phone that's easy to use with one hand."],
  ["Compact Travel Camera", "Camera", 8999, 9, "camera-compact", "A pocket camera that's ready as soon as you switch it on."],
  ["Blue Denim Jeans", "Bottom", 1599, 28, "trousers-denim", "Straight-fit jeans in a mid-blue wash."],
  ["Red Winter Jacket", "Attire", 3499, 7, "jacket-red", "A warm padded jacket for the hills."],
];

// The address this server is reached at: Render sets RENDER_EXTERNAL_URL by itself
const home = () => (process.env.RENDER_EXTERNAL_URL || `http://localhost:${process.env.PORT || 8000}`).replace(/\/$/, "");

const sampleProducts = () => {
  const owner = new mongoose.Types.ObjectId(); // a product needs an owner; no account has this id
  return SAMPLES.map(([name, category, price, Stock, picture, description]) => ({
    name,
    category,
    price,
    Stock,
    description,
    images: [{ public_id: `samples/${picture}`, url: `${home()}/samples/${picture}.svg` }],
    user: owner,
  }));
};

const addSampleProducts = async () => {
  const [products, users] = await Promise.all([Product.countDocuments(), User.countDocuments()]);
  if (products || users) return 0;
  const added = await Product.insertMany(sampleProducts());
  console.log(`New, empty database: added ${added.length} sample products`);
  return added.length;
};

module.exports = { addSampleProducts, sampleProducts };
