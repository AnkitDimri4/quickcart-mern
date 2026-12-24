// Sample products, so a new, empty database still gives visitors a shop to look around.
// They go in once: only when there are no products and no accounts yet. A shop someone has
// started using is never touched, even if every product in it was deleted.
// The brands are made up. `picture` is a file in samples/.
const mongoose = require("mongoose");
const Product = require("./models/productModel");
const User = require("./models/userModel");

const SAMPLES = [
  {
    name: "Everyday Laptop 14", brand: "Nimbus", category: "Laptop", price: 24999, Stock: 8, picture: "laptop-silver", accent: "#5b6cff", featured: true,
    description: "A light 14-inch laptop for study, office work and video calls. It opens flat, charges over USB-C and stays quiet on your desk.",
    highlights: ["Weighs 1.3 kg", "Up to 11 hours on a charge", "Opens flat to 180 degrees"],
    specs: { Screen: "14-inch, 1920 x 1200", Memory: "16 GB", Storage: "512 GB SSD", Ports: "2 USB-C, 1 USB-A, HDMI" },
  },
  {
    name: "Trail Runner Shoes", brand: "Strato", category: "Footwear", price: 2499, Stock: 25, picture: "shoe-runner", accent: "#ff5a1f", featured: true,
    description: "Cushioned running shoes with a sole that grips on wet paths. The knit upper dries quickly after rain.",
    highlights: ["Grips on wet ground", "Quick-drying knit", "Wide toe box"],
    specs: { Weight: "265 g per shoe", "Heel drop": "6 mm", "Best for": "Trails and parks" },
  },
  {
    name: "Pocket Phone 5G", brand: "Orbit", category: "SmartPhones", price: 15999, Stock: 14, picture: "phone-black", accent: "#e0457b", featured: true,
    description: "A 5G phone with a bright 120 Hz screen and a battery that lasts the day, even with maps and music running.",
    highlights: ["120 Hz screen", "Full day on a charge", "Dual 50 MP camera"],
    specs: { Screen: "6.5-inch OLED", Memory: "8 GB", Storage: "128 GB", Battery: "5,000 mAh" },
  },
  {
    name: "Classic Film Camera", brand: "Lumen", category: "Camera", price: 12999, Stock: 5, picture: "camera-classic", accent: "#e08a1e", featured: true,
    description: "A simple camera with a warm look, good for a first try at photography. Every dial does one thing.",
    highlights: ["One dial, one job", "Glass 35 mm lens", "Works without a battery"],
    specs: { Film: "35 mm", Lens: "35 mm, f/2.8", Weight: "480 g" },
  },
  {
    name: "Red Winter Jacket", brand: "Northline", category: "Attire", price: 3499, Stock: 7, picture: "jacket-red", accent: "#d92b3a", featured: true,
    description: "A warm padded jacket for the hills. It packs into its own pocket when the sun comes out.",
    highlights: ["Warm down to 0 degrees C", "Packs into its pocket", "Two zipped pockets"],
    specs: { Outer: "Recycled nylon", Filling: "Polyester padding", Care: "Machine wash cold" },
  },
  {
    name: "Teal Cotton Tee", brand: "Basico", category: "Tops", price: 599, Stock: 45, picture: "shirt-teal", accent: "#17a398",
    description: "A soft cotton T-shirt in a fresh teal, cut a little longer so it stays tucked in.",
    highlights: ["100% cotton", "Holds its colour"],
    specs: { Fabric: "180 GSM cotton", Fit: "Regular", Care: "Machine wash cold" },
  },
  {
    name: "Blue Denim Jeans", brand: "Basico", category: "Bottom", price: 1599, Stock: 28, picture: "trousers-denim", accent: "#3a72e0",
    description: "Straight-fit jeans in a mid-blue wash, with a little stretch for long days.",
    highlights: ["A little stretch", "Five deep pockets"],
    specs: { Fabric: "98% cotton, 2% elastane", Fit: "Straight" },
  },
  {
    name: "City Walkers", brand: "Strato", category: "Footwear", price: 1899, Stock: 22, picture: "shoe-walker", accent: "#7a55f0",
    description: "Light everyday shoes for long days on your feet, with a sole that soaks up hard pavements.",
    highlights: ["Soft on hard floors", "Light enough to forget"],
    specs: { Weight: "220 g per shoe", "Best for": "City walking" },
  },
  {
    name: "Student Laptop 11", brand: "Nimbus", category: "Laptop", price: 18999, Stock: 10, picture: "laptop-blue", accent: "#2f7bff",
    description: "A small, tough laptop that fits in any school bag and survives the trip.",
    highlights: ["Drop-tested case", "Spill-resistant keys"],
    specs: { Screen: "11.6-inch", Memory: "8 GB", Storage: "256 GB SSD" },
  },
  {
    name: "Mini Phone", brand: "Orbit", category: "SmartPhones", price: 9999, Stock: 18, picture: "phone-green", accent: "#17a873",
    description: "A compact phone that's easy to use with one hand and small enough for any pocket.",
    highlights: ["Easy one-handed use", "Headphone socket"],
    specs: { Screen: "5.4-inch", Memory: "6 GB", Storage: "128 GB" },
  },
  {
    name: "Compact Travel Camera", brand: "Lumen", category: "Camera", price: 8999, Stock: 9, picture: "camera-compact", accent: "#d8344f",
    description: "A pocket camera that's ready as soon as you switch it on, with a zoom your phone doesn't have.",
    highlights: ["10x optical zoom", "Ready in a second"],
    specs: { Sensor: "20 MP", Zoom: "10x optical", Weight: "290 g" },
  },
  {
    name: "Olive Field Jacket", brand: "Northline", category: "Attire", price: 2999, Stock: 12, picture: "jacket-olive", accent: "#7f9440",
    description: "A light padded jacket with two zipped pockets, for cool evenings.",
    highlights: ["Light and packable", "Wind-resistant"],
    specs: { Outer: "Cotton and nylon", Care: "Machine wash cold" },
  },
  {
    name: "Classic White Tee", brand: "Basico", category: "Tops", price: 499, Stock: 60, picture: "shirt-white", accent: "#7d93b8",
    description: "A soft cotton T-shirt with a regular fit, for every day of the week.",
    highlights: ["100% cotton", "Not see-through"],
    specs: { Fabric: "180 GSM cotton", Fit: "Regular" },
  },
  {
    name: "Slim Chinos", brand: "Basico", category: "Bottom", price: 1299, Stock: 30, picture: "trousers-chino", accent: "#b98a4e",
    description: "Stretch cotton chinos that work at the office and after it.",
    highlights: ["Stretch waistband", "Hard to crease"],
    specs: { Fabric: "97% cotton, 3% elastane", Fit: "Slim" },
  },
];

// The address this server is reached at: Render sets RENDER_EXTERNAL_URL by itself
const home = () => (process.env.RENDER_EXTERNAL_URL || `http://localhost:${process.env.PORT || 8000}`).replace(/\/$/, "");

const sampleProducts = () => {
  const owner = new mongoose.Types.ObjectId(); // a product needs an owner; no account has this id
  const now = Date.now();
  return SAMPLES.map(({ picture, specs, ...product }, i) => ({
    ...product,
    specs: Object.entries(specs).map(([label, value]) => ({ label, value })),
    images: [{ public_id: `samples/${picture}`, url: `${home()}/samples/${picture}.svg`, cutout: true }],
    user: owner,
    createdAt: new Date(now - i * 60000), // a minute apart, so the list keeps this order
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
