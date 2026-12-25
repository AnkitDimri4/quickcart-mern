// Sample products and collections, so a new, empty database still gives visitors a shop to look
// around. They go in once: only when there are no products and no accounts yet. A shop someone
// has started using is never touched. An admin can still add them to such a shop with the button
// on the admin Products page.
// The brands are made up. The pictures are in frontend/public/shop, and CREDITS.md there says
// where they come from: `shots` is how many views a product has (camera-a.webp, camera-b.webp...),
// and `drawing` is a single drawn picture.
const mongoose = require("mongoose");
const Collection = require("./models/collectionModel");
const Product = require("./models/productModel");
const User = require("./models/userModel");

const SHOES = ["UK 6", "UK 7", "UK 8", "UK 9", "UK 10", "UK 11"];
const TOPS = ["S", "M", "L", "XL", "XXL"];
const JACKETS = ["S", "M", "L", "XL"];
const WAISTS = ["28", "30", "32", "34", "36"];
const TURN = 24; // pictures in a full turn

const SAMPLES = [
  {
    name: "Rangefinder 35", brand: "Lumen", category: "Camera", price: 18999, oldPrice: 21999, Stock: 5, picture: "camera", shots: 4, turn: true, accent: "#c2571d", featured: true,
    description: "A small film camera with brass showing through its black paint. Every dial does one job, so you spend your time looking instead of scrolling through menus.",
    highlights: ["One dial, one job", "Works without a battery", "Gets better with wear"],
    specs: { Film: "35 mm", Lens: "50 mm, f/2", Weight: "560 g" }, tags: ["film", "retro", "gift"],
  },
  {
    name: "Drift Runners", brand: "Strato", category: "Footwear", sizes: SHOES, price: 4499, Stock: 32, picture: "shoe", shots: 4, turn: "shoe-midnight", accent: "#1267a8", featured: true,
    colors: [["Midnight blue", "#1a6da6", "midnight"], ["Beach pink", "#b4707c", "beach"], ["Street red", "#c93e4b", "street"]],
    description: "Knit running shoes with a thick, soft sole. Light enough for a long walk to turn into a run without you planning it.",
    highlights: ["Breathable knit", "Thick, soft sole", "Pull tabs front and back"],
    specs: { Weight: "240 g per shoe", "Heel drop": "8 mm", "Best for": "Roads and pavements" }, tags: ["running", "sport", "sneakers"],
  },
  {
    name: "Goldline Chronograph", brand: "Tideway", category: "Watches", price: 12999, Stock: 6, picture: "chronograph", shots: 4, turn: true, accent: "#9a6b12", featured: true,
    description: "A big, bold watch with hands and a digital display behind the same glass. The gold case is loud, and it means to be.",
    highlights: ["Hands and digital in one", "Glows in the dark", "Safe to swim with"],
    specs: { Case: "48 mm, gold tone", Strap: "Resin", "Water resistance": "10 ATM" }, tags: ["gold", "gift", "sport"],
  },
  {
    name: "Halo Headphones", brand: "Echo Lane", category: "Audio", price: 6999, oldPrice: 8499, Stock: 18, picture: "headphones", shots: 3, turn: "headphones-violet", accent: "#6236e0", featured: true,
    colors: [["Violet", "#6236e0", "violet"], ["Ivory", "#b7a88c", "ivory"], ["Forest", "#1f6b4d", "forest"]],
    description: "Over-ear headphones with deep, soft cushions and a warm sound. They play for 30 hours, and still work by cable after that.",
    highlights: ["30 hours on a charge", "Deep, soft cushions", "Works by cable too"],
    specs: { Type: "Over-ear, closed", Battery: "30 hours", Connection: "Bluetooth 5.3, 3.5 mm", Weight: "262 g" }, tags: ["music", "bluetooth"],
  },
  {
    name: "Captain's Lounge Chair", brand: "Oakhouse", category: "Home", price: 34999, Stock: 3, picture: "lounge-chair", shots: 4, turn: true, accent: "#8a3f24", featured: true,
    description: "Soft brown leather in a bent wooden shell, on a steel base that turns. The kind of chair a book gets finished in.",
    highlights: ["Turns all the way round", "Real wood shell", "Leather that softens with use"],
    specs: { Seat: "Leather", Shell: "Bent plywood", Base: "Polished steel", Height: "102 cm" }, tags: ["furniture", "leather", "reading"],
  },
  {
    name: "Three-Lens Cine Camera", brand: "Lumen", category: "Camera", price: 27999, Stock: 2, picture: "cine-camera", shots: 4, turn: true, accent: "#4f6b46",
    description: "A film camera from the days when changing the lens meant turning the front of the camera. For collectors, and for people who like a good mechanism.",
    highlights: ["Three lenses on one turret", "Winds up by hand", "Metal body"],
    specs: { Film: "8 mm", Lenses: "13, 25 and 38 mm", Weight: "1.4 kg" }, tags: ["film", "retro", "collector"],
  },
  {
    name: "Block Party Boombox", brand: "Echo Lane", category: "Audio", price: 8999, Stock: 7, picture: "boombox", shots: 4, accent: "#a3341f",
    description: "Two big speakers, a tape deck, a radio and a handle. It comes with someone's old stickers, which we left on.",
    highlights: ["Plays tapes and radio", "Two 20 W speakers", "A proper handle"],
    specs: { Power: "40 W", Plays: "Cassette, FM, AM", Weight: "4.2 kg" }, tags: ["retro", "music", "speaker", "party"],
  },
  {
    name: "Little Ukulele", brand: "Echo Lane", category: "Audio", price: 3299, Stock: 14, picture: "ukulele", shots: 4, accent: "#b8662a",
    description: "Four strings and a warm wooden sound. Most people can play a whole song on it by the end of the first weekend.",
    highlights: ["Easy to start on", "Solid wood top", "Fits in a cabin bag"],
    specs: { Size: "Soprano, 53 cm", Top: "Mahogany", Strings: "4, nylon" }, tags: ["music", "instrument", "gift"],
  },
  {
    name: "Engraved Pocket Watch", brand: "Tideway", category: "Watches", price: 7499, Stock: 4, picture: "pocket-watch", shots: 4, accent: "#80592b",
    description: "An engraved case, Roman numerals and a crown you wind each morning. It asks for ten seconds a day and gives them back.",
    highlights: ["Winds by hand", "Engraved all over", "Roman numerals"],
    specs: { Case: "46 mm, bronze tone", Movement: "Hand-wound", Runs: "36 hours" }, tags: ["retro", "gift", "collector"],
  },
  {
    name: "Digital Steel Watch", brand: "Tideway", category: "Watches", price: 1999, oldPrice: 2499, Stock: 26, picture: "digital-watch", shots: 3, accent: "#47718f",
    description: "The steel digital watch everyone's uncle had. Time, date, alarm, and a battery you'll forget about for years.",
    highlights: ["Battery lasts about 7 years", "Alarm and stopwatch", "Steel strap"],
    specs: { Case: "34 mm steel", Battery: "7 years", "Water resistance": "3 ATM" }, tags: ["retro", "everyday"],
  },
  {
    name: "Traveller's Suitcase", brand: "Northline", category: "Bags", price: 5999, Stock: 6, picture: "suitcase", shots: 4, accent: "#6d7a34",
    description: "A hard case with a leather handle, two good clasps and stickers from places it has been. Room for three days, if you're strict.",
    highlights: ["Two metal clasps", "Leather handle", "Comes with its stickers"],
    specs: { Volume: "32 litres", Size: "55 x 38 x 16 cm", Weight: "3.1 kg" }, tags: ["travel", "retro", "luggage"],
  },
  {
    name: "Beige Box Laptop", brand: "Nimbus", category: "Laptop", price: 14999, Stock: 3, picture: "laptop", shots: 4, accent: "#8d7a4c",
    description: "A working laptop from the nineties: thick keys, a trackball and a floppy drive. It won't join a video call, and that's the point.",
    highlights: ["Deep, loud keys", "Built-in trackball", "No notifications"],
    specs: { Screen: "10.4-inch", Memory: "16 MB", Storage: "810 MB", Weight: "2.9 kg" }, tags: ["retro", "collector", "computer"],
  },
  {
    name: "Orbit One Phone", brand: "Orbit", category: "SmartPhones", price: 32999, oldPrice: 36999, Stock: 15, picture: "phone", shots: 2, accent: "#d1405f",
    colors: [["Night", "#4a5670", "night"], ["Rose", "#b85a68", "rose"]],
    description: "A phone with a bright edge-to-edge screen, three cameras and a battery that lasts past dinner.",
    highlights: ["120 Hz screen", "Three cameras", "Charges in 40 minutes"],
    specs: { Screen: "6.5-inch OLED", Memory: "12 GB", Storage: "256 GB", Battery: "5,000 mAh" }, tags: ["mobile", "android"],
  },
  {
    name: "Player One Gamepad", brand: "Pixelworks", category: "Gaming", price: 1499, Stock: 38, picture: "gamepad", shots: 4, accent: "#d1383d",
    description: "Four buttons, one cross and a long cable. No charging, no pairing, no excuses.",
    highlights: ["Never needs charging", "Three-metre cable", "Clicky buttons"],
    specs: { Connection: "USB cable, 3 m", Buttons: "8", Weight: "95 g" }, tags: ["retro", "games", "controller"],
  },
  {
    name: "Curve Game Console", brand: "Pixelworks", category: "Gaming", price: 21999, Stock: 8, picture: "console", shots: 4, accent: "#3b46c9",
    description: "A living-room console with a curved top and one big button on the front. Press it, sit down, play.",
    highlights: ["Plays discs and downloads", "Quiet fan", "Two gamepads at once"],
    specs: { Storage: "1 TB", Output: "4K, 60 frames a second", Size: "31 x 24 x 8 cm" }, tags: ["games", "tv"],
  },
  {
    name: "Teak Armchair", brand: "Oakhouse", category: "Home", price: 24999, oldPrice: 28999, Stock: 4, picture: "armchair", shots: 4, accent: "#96623a",
    description: "A straight wooden frame with two thick black cushions. It looks light, and holds you like it isn't.",
    highlights: ["Solid teak frame", "Cushions come off to clean", "No tools needed"],
    specs: { Frame: "Teak", Seat: "Leather", Size: "66 x 74 x 80 cm" }, tags: ["furniture", "leather", "wood"],
  },
  {
    name: "Orange Desk Lamp", brand: "Oakhouse", category: "Home", price: 3799, Stock: 17, picture: "lamp", shots: 4, accent: "#d4511a",
    description: "A sprung arm that stays exactly where you leave it, in the most cheerful orange we could find.",
    highlights: ["Stays where you put it", "Clamps to any desk", "Warm light"],
    specs: { Reach: "85 cm", Bulb: "E27, up to 40 W", Fits: "Desks up to 6 cm thick" }, tags: ["light", "desk", "study"],
  },
  {
    name: "Twin Bell Alarm Clock", brand: "Oakhouse", category: "Home", price: 1299, Stock: 29, picture: "clock", shots: 4, accent: "#2f8f78",
    description: "Two bells and a hammer. You'll be up on the first ring, and so will next door.",
    highlights: ["Really loud", "Glowing hands", "Keeps your phone out of the bedroom"],
    specs: { Size: "12 cm", Battery: "1 x AA", Alarm: "Two metal bells" }, tags: ["retro", "bedroom", "gift"],
  },
  {
    name: "Haworthia in a Pot", brand: "Oakhouse", category: "Home", price: 549, Stock: 44, picture: "plant", shots: 4, accent: "#3f8a43",
    description: "A small striped plant that likes to be left alone. Water it twice a month and it's happy.",
    highlights: ["Hard to kill", "Pot included", "Fine with little sun"],
    specs: { Height: "18 cm", Water: "Twice a month", Light: "Bright, not direct" }, tags: ["green", "desk", "gift"],
  },
  {
    name: "Tall Clay Vase", brand: "Oakhouse", category: "Home", price: 1899, Stock: 21, picture: "vase", shots: 2, accent: "#b45f3c",
    colors: [["Clay", "#b45f3c", "clay"], ["Sage", "#6d8f68", "sage"], ["Ink", "#40557d", "ink"], ["Chalk", "#8e9099", "white"]],
    description: "A heavy hand-finished vase in four glazes. It looks right with one branch in it, or with nothing.",
    highlights: ["Hand finished", "Holds water", "Four glazes"],
    specs: { Height: "34 cm", Opening: "14 cm", Material: "Stoneware" }, tags: ["decor", "ceramic", "gift"],
  },
  {
    name: "Bush Hat", brand: "Northline", category: "Accessories", price: 1199, Stock: 33, picture: "hat", shots: 4, accent: "#8a7a45",
    description: "A soft cotton hat with a wide brim. It folds into a pocket and comes out looking the same.",
    highlights: ["Wide brim", "Folds flat", "Side vents"],
    specs: { Fabric: "Cotton canvas", Brim: "7 cm", Care: "Hand wash" }, tags: ["travel", "sun", "outdoor"],
  },
  {
    name: "Sunset Aviators", brand: "Northline", category: "Accessories", price: 2299, oldPrice: 2899, Stock: 24, picture: "sunglasses", shots: 4, accent: "#a0348f",
    description: "Light metal frames with lenses that go from pink to violet. Full sun protection, and a better-looking evening.",
    highlights: ["Blocks all UV", "Mirror lenses", "Weighs 26 g"],
    specs: { Frame: "Steel", Lens: "UV400", Weight: "26 g" }, tags: ["sun", "travel", "summer"],
  },
  {
    name: "Summit Bottle", brand: "Northline", category: "Accessories", price: 999, Stock: 52, picture: "bottle", shots: 4, accent: "#8c8a12",
    description: "A steel bottle with a grippy base. Cold for a day, hot through a night, and it survives being dropped down a hill.",
    highlights: ["Cold for 24 hours", "Hot for 12", "Doesn't leak"],
    specs: { Volume: "750 ml", Material: "Steel", Weight: "340 g" }, tags: ["travel", "outdoor", "sport"],
  },
  {
    name: "Garden Boots", brand: "Northline", category: "Footwear", sizes: SHOES, price: 1799, Stock: 27, picture: "boots", shots: 4, accent: "#1f7a4d",
    description: "Tall green rubber boots for monsoon lanes, muddy gardens and jumping in puddles on purpose.",
    highlights: ["Fully waterproof", "Deep grip", "Rinse clean"],
    specs: { Material: "Natural rubber", Height: "36 cm", Lining: "Cotton" }, tags: ["rain", "monsoon", "outdoor"],
  },
  {
    name: "Red Winter Jacket", brand: "Northline", category: "Attire", sizes: JACKETS, price: 3499, Stock: 7, drawing: "jacket-red", accent: "#d92b3a",
    description: "A warm padded jacket for the hills. It packs into its own pocket when the sun comes out.",
    highlights: ["Warm down to 0 degrees C", "Packs into its pocket", "Two zipped pockets"],
    specs: { Outer: "Recycled nylon", Filling: "Polyester padding", Care: "Machine wash cold" },
  },
  {
    name: "Teal Cotton Tee", brand: "Basico", category: "Tops", sizes: TOPS, price: 599, Stock: 45, drawing: "shirt-teal", accent: "#17a398",
    description: "A soft cotton T-shirt in a fresh teal, cut a little longer so it stays tucked in.",
    highlights: ["100% cotton", "Holds its colour"],
    specs: { Fabric: "180 GSM cotton", Fit: "Regular", Care: "Machine wash cold" },
  },
  {
    name: "Blue Denim Jeans", brand: "Basico", category: "Bottom", sizes: WAISTS, price: 1599, Stock: 28, drawing: "trousers-denim", accent: "#3a72e0",
    description: "Straight-fit jeans in a mid-blue wash, with a little stretch for long days.",
    highlights: ["A little stretch", "Five deep pockets"],
    specs: { Fabric: "98% cotton, 2% elastane", Fit: "Straight" },
  },
  {
    name: "Olive Field Jacket", brand: "Northline", category: "Attire", sizes: JACKETS, price: 2999, Stock: 12, drawing: "jacket-olive", accent: "#7f9440",
    description: "A light padded jacket with two zipped pockets, for cool evenings.",
    highlights: ["Light and packable", "Wind-resistant"],
    specs: { Outer: "Cotton and nylon", Care: "Machine wash cold" },
  },
  {
    name: "Classic White Tee", brand: "Basico", category: "Tops", sizes: TOPS, price: 499, Stock: 60, drawing: "shirt-white", accent: "#7d93b8",
    description: "A soft cotton T-shirt with a regular fit, for every day of the week.",
    highlights: ["100% cotton", "Not see-through"],
    specs: { Fabric: "180 GSM cotton", Fit: "Regular" },
  },
  {
    name: "Slim Chinos", brand: "Basico", category: "Bottom", sizes: WAISTS, price: 1299, Stock: 30, drawing: "trousers-chino", accent: "#b98a4e",
    description: "Stretch cotton chinos that work at the office and after it.",
    highlights: ["Stretch waistband", "Hard to crease"],
    specs: { Fabric: "97% cotton, 3% elastane", Fit: "Slim" },
  },
];

// Named products, in the order they're shown. The first four make up the cover.
const COLLECTIONS = [
  {
    name: "Weekend away", slug: "weekend-away", accent: "#c26a22", position: 10,
    line: "One case, two days, no plan.",
    story: "Everything here fits in the suitcase or on you. Pack the camera last, so it comes out first.",
    products: ["Traveller's Suitcase", "Sunset Aviators", "Rangefinder 35", "Summit Bottle", "Bush Hat", "Drift Runners", "Garden Boots"],
  },
  {
    name: "Analogue hours", slug: "analogue-hours", accent: "#8c2f3a", position: 20,
    line: "Things that tick, click and wind.",
    story: "None of these will send you a notification. They have springs, dials and tape instead, and they do one thing for as long as you look after them.",
    products: ["Engraved Pocket Watch", "Three-Lens Cine Camera", "Twin Bell Alarm Clock", "Block Party Boombox", "Rangefinder 35", "Beige Box Laptop", "Little Ukulele"],
  },
  {
    name: "The quiet corner", slug: "the-quiet-corner", accent: "#2c6b56", position: 30,
    line: "A chair, a lamp, and nobody asking.",
    story: "Start with the chair and build outwards. The lamp goes on the left if you're right-handed, and the plant only needs you twice a month.",
    products: ["Captain's Lounge Chair", "Orange Desk Lamp", "Haworthia in a Pot", "Tall Clay Vase", "Teak Armchair", "Halo Headphones"],
  },
  {
    name: "Game night", slug: "game-night", accent: "#4338ca", position: 40,
    line: "First to ten wins. Loser makes chai.",
    story: "A console, enough controllers, something loud to play in between and a good seat for whoever is sitting this one out.",
    products: ["Curve Game Console", "Player One Gamepad", "Halo Headphones", "Block Party Boombox", "Captain's Lounge Chair"],
  },
  {
    name: "On the move", slug: "on-the-move", accent: "#0f74b8", position: 50,
    line: "For people who take the stairs.",
    story: "Shoes that forgive you, a watch that doesn't mind the rain, and enough water to get home.",
    products: ["Drift Runners", "Goldline Chronograph", "Summit Bottle", "Halo Headphones", "Digital Steel Watch", "Teal Cotton Tee"],
  },
  {
    name: "Everyday uniform", slug: "everyday-uniform", accent: "#a63a54", position: 60,
    line: "Six pieces, most of the week.",
    story: "Clothes that go with each other, so getting dressed takes a minute.",
    products: ["Red Winter Jacket", "Blue Denim Jeans", "Teal Cotton Tee", "Slim Chinos", "Olive Field Jacket", "Classic White Tee"],
  },
];

const image = (file) => ({ public_id: `samples/${file}`, url: `/shop/${file}`, cutout: true });
const views = (picture, shots) => Array.from({ length: shots }, (_, i) => image(`${picture}-${"abcd"[i]}.webp`));

const toProduct = ({ picture, drawing, shots, colors = [], turn, specs, ...product }) => ({
  ...product,
  specs: Object.entries(specs).map(([label, value]) => ({ label, value })),
  colors: colors.map(([name, hex], i) => ({ name, hex, picture: i * shots })),
  images: drawing
    ? [image(`${drawing}.svg`)]
    : colors.length
      ? colors.flatMap(([, , file]) => views(`${picture}-${file}`, shots))
      : views(picture, shots),
  ...(turn && { turn: { folder: `/shop/turn/${turn === true ? picture : turn}`, frames: TURN } }),
});

// A product needs an owner. In an empty shop that's an id no account has.
const sampleProducts = (owner = new mongoose.Types.ObjectId()) => {
  const now = Date.now();
  return SAMPLES.map((sample, i) => ({
    ...toProduct(sample),
    user: owner,
    createdAt: new Date(now - i * 60000), // a minute apart, so the list keeps this order
  }));
};

// Adds what isn't there yet. Products and collections already in the shop stay as they are.
const addMissingSamples = async (owner) => {
  const samples = sampleProducts(owner);
  const names = samples.map(({ name }) => name);
  const taken = new Set((await Product.find({ name: { $in: names } }).select("name")).map(({ name }) => name));
  const products = await Product.insertMany(samples.filter(({ name }) => !taken.has(name)));

  const ids = new Map((await Product.find({ name: { $in: names } }).select("name")).map(({ name, _id }) => [name, _id]));
  const slugs = new Set((await Collection.find().select("slug")).map(({ slug }) => slug));
  const collections = await Collection.insertMany(
    COLLECTIONS.filter(({ slug }) => !slugs.has(slug)).map((collection) => ({
      ...collection,
      products: collection.products.map((name) => ids.get(name)).filter(Boolean),
    }))
  );
  return { products: products.length, collections: collections.length };
};

const addSampleProducts = async () => {
  const [products, users] = await Promise.all([Product.countDocuments(), User.countDocuments()]);
  if (products || users) return 0;
  const added = await addMissingSamples();
  console.log(`New, empty database: added ${added.products} sample products and ${added.collections} collections`);
  return added.products;
};

module.exports = { addMissingSamples, addSampleProducts, sampleProducts, COLLECTIONS };
