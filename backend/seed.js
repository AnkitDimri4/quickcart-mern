// Sample products and collections, so a new, empty database still gives visitors a shop to look
// around. They go in once: only when there are no products and no accounts yet. A shop someone
// has started using is never touched. An admin can still add them to such a shop with the button
// on the admin Products page.
// The brands are made up. The photos are in frontend/public/shop, and CREDITS.md there says where
// they come from. Every product, or every colour of one, has three: camera-a.webp is the front,
// -b a close-up and -c another side. The shop windows on the home page (Home/street.json) show
// these products too, and find them by the start of their photo's name.
const mongoose = require("mongoose");
const Collection = require("./models/collectionModel");
const Product = require("./models/productModel");
const User = require("./models/userModel");

const SHOES = ["UK 6", "UK 7", "UK 8", "UK 9", "UK 10", "UK 11"];
const SHOTS = 3; // photos of each product, or of each colour
const TURN = 24; // photos in a full turn

const SAMPLES = [
  {
    name: "Rangefinder 35", brand: "Lumen", category: "Camera", price: 18999, oldPrice: 21999, Stock: 5, picture: "camera", turn: true, accent: "#d9561e", featured: true,
    description: "A small film camera with brass showing through its black paint. Every dial does one job, so you spend your time looking instead of scrolling through menus.",
    highlights: ["One dial, one job", "Works without a battery", "Gets better with wear"],
    specs: { Film: "35 mm", Lens: "50 mm, f/2", Weight: "560 g" }, tags: ["film", "retro", "gift"],
  },
  {
    name: "Drift Runners", brand: "Strato", category: "Footwear", sizes: SHOES, price: 4499, Stock: 32, picture: "shoe", turn: "shoe-midnight", accent: "#ef7a62", featured: true,
    colors: [["Midnight blue", "#1a6da6", "midnight"], ["Beach pink", "#b4707c", "beach"], ["Street red", "#c93e4b", "street"]],
    description: "Knit running shoes with a thick, soft sole. Light enough for a long walk to turn into a run without you planning it.",
    highlights: ["Breathable knit", "Thick, soft sole", "Pull tabs front and back"],
    specs: { Weight: "240 g per shoe", "Heel drop": "8 mm", "Best for": "Roads and pavements" }, tags: ["running", "sport", "sneakers"],
  },
  {
    name: "Goldline Chronograph", brand: "Tideway", category: "Watches", price: 12999, Stock: 6, picture: "chronograph", turn: true, accent: "#143a52", featured: true,
    description: "A big, bold watch with hands and a digital display behind the same glass. The gold case is loud, and it means to be.",
    highlights: ["Hands and digital in one", "Glows in the dark", "Safe to swim with"],
    specs: { Case: "48 mm, gold tone", Strap: "Resin", "Water resistance": "10 ATM" }, tags: ["gold", "gift", "sport"],
  },
  {
    name: "Halo Headphones", brand: "Echo Lane", category: "Audio", price: 6999, oldPrice: 8499, Stock: 18, picture: "headphones", turn: "headphones-violet", accent: "#8f7ff0", featured: true,
    colors: [["Violet", "#6236e0", "violet"], ["Ivory", "#b7a88c", "ivory"], ["Forest", "#1f6b4d", "forest"]],
    description: "Over-ear headphones with deep, soft cushions and a warm sound. They play for 30 hours, and still work by cable after that.",
    highlights: ["30 hours on a charge", "Deep, soft cushions", "Works by cable too"],
    specs: { Type: "Over-ear, closed", Battery: "30 hours", Connection: "Bluetooth 5.3, 3.5 mm", Weight: "262 g" }, tags: ["music", "bluetooth"],
  },
  {
    name: "Captain's Lounge Chair", brand: "Oakhouse", category: "Home", price: 34999, Stock: 3, picture: "lounge-chair", turn: true, accent: "#93ad86", featured: true,
    description: "Soft brown leather in a bent wooden shell, on a steel base that turns. The kind of chair a book gets finished in.",
    highlights: ["Turns all the way round", "Real wood shell", "Leather that softens with use"],
    specs: { Seat: "Leather", Shell: "Bent plywood", Base: "Polished steel", Height: "102 cm" }, tags: ["furniture", "leather", "reading"],
  },
  {
    name: "Three-Lens Cine Camera", brand: "Lumen", category: "Camera", price: 27999, Stock: 2, picture: "cine-camera", accent: "#8f2430",
    description: "A film camera from the days when changing the lens meant turning the front of the camera. For collectors, and for people who like a good mechanism.",
    highlights: ["Three lenses on one turret", "Winds up by hand", "Metal body"],
    specs: { Film: "8 mm", Lenses: "13, 25 and 38 mm", Weight: "1.4 kg" }, tags: ["film", "retro", "collector"],
  },
  {
    name: "Block Party Boombox", brand: "Echo Lane", category: "Audio", price: 8999, Stock: 7, picture: "boombox", accent: "#f08fae",
    description: "Two big speakers, a tape deck, a radio and a handle. It comes with someone's old stickers, which we left on.",
    highlights: ["Plays tapes and radio", "Two 20 W speakers", "A proper handle"],
    specs: { Power: "40 W", Plays: "Cassette, FM, AM", Weight: "4.2 kg" }, tags: ["retro", "music", "speaker", "party"],
  },
  {
    name: "Little Ukulele", brand: "Echo Lane", category: "Audio", price: 3299, Stock: 14, picture: "ukulele", accent: "#1f9a92",
    description: "Four strings and a warm wooden sound. Most people can play a whole song on it by the end of the first weekend.",
    highlights: ["Easy to start on", "Solid wood top", "Fits in a cabin bag"],
    specs: { Size: "Soprano, 53 cm", Top: "Mahogany", Strings: "4, nylon" }, tags: ["music", "instrument", "gift"],
  },
  {
    name: "Engraved Pocket Watch", brand: "Tideway", category: "Watches", price: 7499, Stock: 4, picture: "pocket-watch", accent: "#174438",
    description: "An engraved case, Roman numerals and a crown you wind each morning. It asks for ten seconds a day and gives them back.",
    highlights: ["Winds by hand", "Engraved all over", "Roman numerals"],
    specs: { Case: "46 mm, bronze tone", Movement: "Hand-wound", Runs: "36 hours" }, tags: ["retro", "gift", "collector"],
  },
  {
    name: "Digital Steel Watch", brand: "Risto", category: "Watches", price: 1999, oldPrice: 2499, Stock: 26, picture: "digital-watch", accent: "#73b7e4",
    description: "The steel digital watch everyone's uncle had. Time, date, alarm, a green light, and a battery you'll forget about for years.",
    highlights: ["Battery lasts about 7 years", "Alarm and stopwatch", "Steel strap"],
    specs: { Case: "34 mm steel", Battery: "7 years", "Water resistance": "3 ATM" }, tags: ["retro", "everyday"],
  },
  {
    name: "Traveller's Suitcase", brand: "Northline", category: "Bags", price: 5999, Stock: 6, picture: "suitcase", accent: "#ee9a5e",
    description: "A hard case with a leather handle, two good clasps and stickers from places it has been. Room for three days, if you're strict.",
    highlights: ["Two metal clasps", "Leather handle", "Comes with its stickers"],
    specs: { Volume: "32 litres", Size: "55 x 38 x 16 cm", Weight: "3.1 kg" }, tags: ["travel", "retro", "luggage"],
  },
  {
    name: "Beige Box Laptop", brand: "Nimbus", category: "Laptop", price: 14999, Stock: 3, picture: "laptop", accent: "#a99fdc",
    description: "A working laptop from the nineties: thick keys, a trackball and a floppy drive. It won't join a video call, and that's the point.",
    highlights: ["Deep, loud keys", "Built-in trackball", "No notifications"],
    specs: { Screen: "10.4-inch", Memory: "16 MB", Storage: "810 MB", Weight: "2.9 kg" }, tags: ["retro", "collector", "computer"],
  },
  {
    name: "Orbit One Phone", brand: "Orbit", category: "SmartPhones", price: 32999, oldPrice: 36999, Stock: 15, picture: "phone", accent: "#3a4fe0",
    colors: [["Night", "#4a5670", "night"], ["Rose", "#b85a68", "rose"]],
    description: "A phone with a bright edge-to-edge screen, three cameras and a battery that lasts past dinner.",
    highlights: ["120 Hz screen", "Three cameras", "Charges in 40 minutes"],
    specs: { Screen: "6.5-inch OLED", Memory: "12 GB", Storage: "256 GB", Battery: "5,000 mAh" }, tags: ["mobile", "android"],
  },
  {
    name: "Player One Gamepad", brand: "Pixelworks", category: "Gaming", price: 1499, Stock: 38, picture: "gamepad", accent: "#dc3f35",
    description: "Six buttons, one cross and nothing else to learn. Hand it to anyone and they know what to do.",
    highlights: ["No cable", "40 hours on a charge", "Clicky buttons"],
    specs: { Connection: "Bluetooth 5.0", Battery: "40 hours", Weight: "95 g" }, tags: ["retro", "games", "controller"],
  },
  {
    name: "Curve Game Console", brand: "Pixelworks", category: "Gaming", price: 21999, Stock: 8, picture: "console", accent: "#5340d8",
    description: "A living-room console with a curved top and one big button on the front. Press it, sit down, play.",
    highlights: ["Plays discs and downloads", "Quiet fan", "Two gamepads at once"],
    specs: { Storage: "1 TB", Output: "4K, 60 frames a second", Size: "31 x 24 x 8 cm" }, tags: ["games", "tv"],
  },
  {
    name: "Teak Armchair", brand: "Oakhouse", category: "Home", price: 24999, oldPrice: 28999, Stock: 4, picture: "armchair", accent: "#d99a26",
    description: "A straight wooden frame with two thick black cushions. It looks light, and holds you like it isn't.",
    highlights: ["Solid teak frame", "Cushions come off to clean", "No tools needed"],
    specs: { Frame: "Teak", Seat: "Leather", Size: "66 x 74 x 80 cm" }, tags: ["furniture", "leather", "wood"],
  },
  {
    name: "Orange Desk Lamp", brand: "Oakhouse", category: "Home", price: 3799, Stock: 17, picture: "lamp", accent: "#8fbfdc",
    description: "A sprung arm that stays exactly where you leave it, in the most cheerful orange we could find.",
    highlights: ["Stays where you put it", "Clamps to any desk", "Warm light"],
    specs: { Reach: "85 cm", Bulb: "E27, up to 40 W", Fits: "Desks up to 6 cm thick" }, tags: ["light", "desk", "study"],
  },
  {
    name: "Twin Bell Alarm Clock", brand: "Oakhouse", category: "Home", price: 1299, Stock: 29, picture: "clock", accent: "#5fb39b",
    description: "Two bells and a hammer. You'll be up on the first ring, and so will next door.",
    highlights: ["Really loud", "Glowing hands", "Keeps your phone out of the bedroom"],
    specs: { Size: "12 cm", Battery: "1 x AA", Alarm: "Two metal bells" }, tags: ["retro", "bedroom", "gift"],
  },
  {
    name: "Haworthia in a Pot", brand: "Oakhouse", category: "Home", price: 549, Stock: 44, picture: "plant", accent: "#f0b59c",
    description: "A small striped plant that likes to be left alone. Water it twice a month and it's happy.",
    highlights: ["Hard to kill", "Pot included", "Fine with little sun"],
    specs: { Height: "18 cm", Water: "Twice a month", Light: "Bright, not direct" }, tags: ["green", "desk", "gift"],
  },
  {
    name: "Tall Clay Vase", brand: "Oakhouse", category: "Home", price: 1899, Stock: 21, picture: "vase", accent: "#e6b48f",
    colors: [["Clay", "#b45f3c", "clay"], ["Sage", "#6d8f68", "sage"], ["Ink", "#40557d", "ink"], ["Chalk", "#8e9099", "white"]],
    description: "A heavy hand-finished vase in four glazes. It looks right with one branch in it, or with nothing.",
    highlights: ["Hand finished", "Holds water", "Four glazes"],
    specs: { Height: "34 cm", Opening: "14 cm", Material: "Stoneware" }, tags: ["decor", "ceramic", "gift"],
  },
  {
    name: "Bush Hat", brand: "Northline", category: "Accessories", price: 1199, Stock: 33, picture: "hat", accent: "#6d7f35",
    description: "A soft cotton hat with a wide brim. It folds into a pocket and comes out looking the same.",
    highlights: ["Wide brim", "Folds flat", "Side vents"],
    specs: { Fabric: "Cotton canvas", Brim: "7 cm", Care: "Hand wash" }, tags: ["travel", "sun", "outdoor"],
  },
  {
    name: "Sunset Aviators", brand: "Northline", category: "Accessories", price: 2299, oldPrice: 2899, Stock: 24, picture: "sunglasses", accent: "#f2bd1d",
    description: "Light metal frames with lenses that go from pink to violet. Full sun protection, and a better-looking evening.",
    highlights: ["Blocks all UV", "Mirror lenses", "Weighs 26 g"],
    specs: { Frame: "Steel", Lens: "UV400", Weight: "26 g" }, tags: ["sun", "travel", "summer"],
  },
  {
    name: "Summit Bottle", brand: "Northline", category: "Accessories", price: 999, Stock: 52, picture: "bottle", accent: "#145a5e",
    description: "A steel bottle with a grippy base. Cold for a day, hot through a night, and it survives being dropped down a hill.",
    highlights: ["Cold for 24 hours", "Hot for 12", "Doesn't leak"],
    specs: { Volume: "750 ml", Material: "Steel", Weight: "340 g" }, tags: ["travel", "outdoor", "sport"],
  },
  {
    name: "Garden Boots", brand: "Northline", category: "Footwear", sizes: SHOES, price: 1799, Stock: 27, picture: "boots", accent: "#f39ab0",
    description: "Tall green rubber boots for monsoon lanes, muddy gardens and jumping in puddles on purpose.",
    highlights: ["Fully waterproof", "Deep grip", "Rinse clean"],
    specs: { Material: "Natural rubber", Height: "36 cm", Lining: "Cotton" }, tags: ["rain", "monsoon", "outdoor"],
  },
];

// Named products, in the order they're shown. The first eight stand in its window.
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
    products: ["Drift Runners", "Goldline Chronograph", "Summit Bottle", "Halo Headphones", "Digital Steel Watch", "Sunset Aviators"],
  },
];

const views = (picture) =>
  Array.from({ length: SHOTS }, (_, i) => {
    const file = `${picture}-${"abc"[i]}.webp`;
    return { public_id: `samples/${file}`, url: `/shop/${file}` };
  });

const toProduct = ({ picture, colors = [], turn, specs, ...product }) => ({
  ...product,
  specs: Object.entries(specs).map(([label, value]) => ({ label, value })),
  colors: colors.map(([name, hex], i) => ({ name, hex, picture: i * SHOTS })),
  images: colors.length ? colors.flatMap(([, , file]) => views(`${picture}-${file}`)) : views(picture),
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
