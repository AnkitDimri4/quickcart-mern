// Sample products and collections, so a new, empty database still gives visitors a shop to look
// around. They go in once: only when there are no products and no accounts yet. A shop someone
// has started using is never touched. An admin can still add them to such a shop with the button
// on the admin Products page.
// The brands are made up. The photos are in frontend/public/shop, and CREDITS.md there says where
// they come from. Every product, or every colour of one, has two or three: camera-a.webp is the
// front, -b a close-up and -c another side. small/camera-a.webp is a little copy for lists. The shop
// windows on the home page (Home/street.json) show these products too, and find them by the start of
// their photo's name.
const mongoose = require("mongoose");
const Collection = require("./models/collectionModel");
const Product = require("./models/productModel");
const User = require("./models/userModel");

const SHOES = ["UK 6", "UK 7", "UK 8", "UK 9", "UK 10", "UK 11"];
const TOPS = ["S", "M", "L", "XL"];
const WAISTS = ["28", "30", "32", "34", "36"];
const SHOTS = 3; // photos of each product, or of each colour, unless it says otherwise with `shots`
const TURN = 24; // photos in a full turn

const SAMPLES = [
  {
    name: "Nimbus Air 13", brand: "Nimbus", category: "Laptop", price: 64999, oldPrice: 69999, Stock: 12, picture: "air", turn: true, accent: "#f2643a", featured: true,
    description: "A thin aluminium laptop with no fan, so it never makes a sound. Charge it overnight and leave the charger at home.",
    highlights: ["No fan, no noise", "18 hours on a charge", "Thinner than a finger"],
    specs: { Screen: "13.4-inch, 2560 x 1664", Memory: "16 GB", Storage: "512 GB", Weight: "1.2 kg" }, tags: ["computer", "study", "work", "travel"],
  },
  {
    name: "Night Shift Backpack", brand: "Northline", category: "Bags", price: 4499, Stock: 18, picture: "city-pack", shots: 2, accent: "#a9c400", featured: true,
    description: "A small black backpack with one flap and one strap. A tablet, a bottle and a jumper go in, and it still looks tidy.",
    highlights: ["Closes with one hand", "Doesn't mind rain", "Hidden back pocket"],
    specs: { Volume: "12 litres", Material: "Vegan leather", Weight: "780 g" }, tags: ["work", "city", "small"],
  },
  {
    name: "Halo Headphones", brand: "Echo Lane", category: "Audio", price: 6999, oldPrice: 8499, Stock: 18, picture: "headphones", turn: "headphones-violet", accent: "#8f7ff0", featured: true,
    colors: [["Violet", "#6236e0", "violet"], ["Ivory", "#b7a88c", "ivory"], ["Forest", "#1f6b4d", "forest"]],
    description: "Over-ear headphones with deep, soft cushions and a warm sound. They play for 30 hours, and still work by cable after that.",
    highlights: ["30 hours on a charge", "Deep, soft cushions", "Works by cable too"],
    specs: { Type: "Over-ear, closed", Battery: "30 hours", Connection: "Bluetooth 5.3, 3.5 mm", Weight: "262 g" }, tags: ["music", "bluetooth"],
  },
  {
    name: "Cream Soda Sunglasses", brand: "Northline", category: "Accessories", price: 1799, Stock: 27, picture: "cream-shades", shots: 2, accent: "#e0529a", featured: true,
    description: "Thick cream frames with warm brown lenses. Everything looks like the last week of a holiday.",
    highlights: ["Blocks all UV", "Thick, light frame", "Comes with a case"],
    specs: { Frame: "Acetate", Lens: "UV400", Weight: "31 g" }, tags: ["sun", "summer", "party"],
  },
  {
    name: "Captain's Lounge Chair", brand: "Oakhouse", category: "Home", price: 34999, Stock: 3, picture: "lounge-chair", turn: true, accent: "#93ad86", featured: true,
    description: "Soft brown leather in a bent wooden shell, on a steel base that turns. The kind of chair a book gets finished in.",
    highlights: ["Turns all the way round", "Real wood shell", "Leather that softens with use"],
    specs: { Seat: "Leather", Shell: "Bent plywood", Base: "Polished steel", Height: "102 cm" }, tags: ["furniture", "leather", "reading"],
  },
  {
    name: "Rangefinder 35", brand: "Lumen", category: "Camera", price: 18999, oldPrice: 21999, Stock: 5, picture: "camera", turn: true, accent: "#d9561e", featured: true,
    description: "A small film camera with brass showing through its black paint. Every dial does one job, so you spend your time looking instead of scrolling through menus.",
    highlights: ["One dial, one job", "Works without a battery", "Gets better with wear"],
    specs: { Film: "35 mm", Lens: "50 mm, f/2", Weight: "560 g" }, tags: ["film", "retro", "gift"],
  },
  {
    name: "Bouquet Boots", brand: "Hobnail", category: "Footwear", sizes: SHOES, price: 4799, Stock: 16, picture: "flower-boot", shots: 2, accent: "#f2c200", featured: true,
    description: "Cream ankle boots on a block heel you can walk in all day. The flowers were our idea, and don't come with them.",
    highlights: ["Heel you can walk in", "Zip on the side", "Soft lining"],
    specs: { Upper: "Leather", Heel: "7 cm block", Height: "Ankle" }, tags: ["boots", "party", "spring", "gift"],
  },
  {
    name: "Orbit Pocket", brand: "Orbit", category: "SmartPhones", price: 54999, oldPrice: 59999, Stock: 11, picture: "clap", turn: true, accent: "#1f8f6d", featured: true,
    description: "Folds in half and disappears into a shirt pocket. Leave it half open on a table and it holds itself up for calls and photos.",
    highlights: ["Folds to half its size", "Stands up by itself", "A second screen on the front"],
    specs: { Screen: "6.7-inch, folding", "Front screen": "3.4-inch", Memory: "8 GB", Storage: "256 GB" }, tags: ["mobile", "android", "folding"],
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
    name: "Terracotta Bomber", brand: "Thimble", category: "Attire", sizes: TOPS, price: 3999, Stock: 14, picture: "terracotta-bomber", shots: 2, accent: "#b4613f", featured: true,
    description: "A light bomber the colour of a flowerpot, with a zip pocket on the sleeve for a ticket or a key.",
    highlights: ["Light, but blocks the wind", "Zip pocket on the sleeve", "Ribbed collar and cuffs"],
    specs: { Outside: "Nylon", Lining: "Polyester", Fit: "Regular" }, tags: ["bomber", "jacket", "spring"],
  },
  {
    name: "Red Ball Joystick", brand: "Pixelworks", category: "Gaming", price: 2199, Stock: 24, picture: "joystick", shots: 2, accent: "#7a3530", featured: true,
    description: "A stick, a red ball and four buttons. It plugs into anything with USB, and brings 1984 along with it.",
    highlights: ["Clicks in eight directions", "Works with USB", "Won't slide off the table"],
    specs: { Connection: "USB, 2 m cable", Buttons: "4", Weight: "430 g" }, tags: ["retro", "games", "controller", "arcade"],
  },
  {
    name: "Rose Clasp Handbag", brand: "Thimble", category: "Bags", price: 5499, Stock: 9, picture: "pink-handbag", shots: 2, accent: "#c98a80", featured: true,
    description: "Smooth pink leather, and a brass clasp that closes with a click you'll do for fun.",
    highlights: ["Brass turning clasp", "Fits a phone, keys and a book", "Handle or shoulder strap"],
    specs: { Size: "24 x 16 x 8 cm", Material: "Leather", Weight: "520 g" }, tags: ["handbag", "party", "gift", "pink"],
  },
  {
    name: "Raid 17 Gaming Laptop", brand: "Pixelworks", category: "Laptop", price: 139999, oldPrice: 154999, Stock: 4, picture: "raid", accent: "#2a1a66",
    description: "A seventeen-inch screen, keys that glow like a fairground, and a row of vents at the back that mean business. It plays the new ones with everything turned up.",
    highlights: ["165 pictures a second", "Every key lights up", "Stays cool on a desk"],
    specs: { Screen: "17.3-inch, 165 Hz", Graphics: "12 GB", Memory: "32 GB", Weight: "2.7 kg" }, tags: ["computer", "games", "gaming"],
  },
  {
    name: "Stepping Stone Sneakers", brand: "Strato", category: "Footwear", sizes: SHOES, price: 3999, Stock: 28, picture: "sneaker-stone", accent: "#d4661c",
    description: "White leather, sand-coloured suede and a flat rubber sole. They go with everything you own, and they only look better scuffed.",
    highlights: ["Leather and suede", "Padded heel", "Laces that stay tied"],
    specs: { Upper: "Leather and suede", Sole: "Rubber", "Best for": "Every day" }, tags: ["sneakers", "everyday", "white"],
  },
  {
    name: "Carnival Camera", brand: "Lumen", category: "Camera", price: 7499, Stock: 8, picture: "pop-camera", accent: "#1fae9d",
    description: "Purple, yellow and blue on the outside, a plain honest film camera on the inside. People smile before you've asked them to.",
    highlights: ["Takes ordinary film", "Focuses by itself", "Zoom lens"],
    specs: { Film: "35 mm", Lens: "35 to 70 mm", Weight: "410 g" }, tags: ["film", "colour", "party", "gift"],
  },
  {
    name: "Cherry Watch", brand: "Risto", category: "Watches", price: 2799, Stock: 20, picture: "red-watch", shots: 2, accent: "#a83248",
    description: "One colour, from the strap to the numbers. You read the time a little slower, which is rather the idea.",
    highlights: ["One colour all over", "Soft strap", "Weighs next to nothing"],
    specs: { Case: "38 mm", Strap: "Silicone", "Water resistance": "3 ATM" }, tags: ["colour", "everyday", "gift"],
  },
  {
    name: "Woven Speaker", brand: "Echo Lane", category: "Audio", price: 5499, oldPrice: 6499, Stock: 15, picture: "cloth-speaker", shots: 2, accent: "#5b7f98",
    description: "A speaker in a woven blue jacket, with one big knob and a handle. It fills a kitchen, and doesn't look like a gadget.",
    highlights: ["One knob does it all", "Carry it by the handle", "Cloth front"],
    specs: { Power: "20 W", Connection: "Bluetooth 5.0, 3.5 mm", Size: "20 x 28 x 11 cm" }, tags: ["music", "bluetooth", "speaker", "kitchen"],
  },
  {
    name: "Button Wallet", brand: "Thimble", category: "Accessories", price: 899, Stock: 64, picture: "wallets", shots: 2, accent: "#5aaee6",
    colors: [["Sky", "#3fb1e3"], ["Forest", "#1f5a3c"], ["Coral", "#ee7a68"], ["Pink", "#f389bd"], ["Tan", "#c8742f"], ["Navy", "#26305e"]],
    description: "A little leather wallet that closes with a loop and a button. It holds six cards, some notes and one lucky coin.",
    highlights: ["Closes with a button", "Holds six cards", "Fits a front pocket"],
    specs: { Size: "9 x 8 cm", Material: "Leather", Weight: "45 g" }, tags: ["leather", "gift", "colour", "small"],
  },
  {
    name: "Orbit Fold", brand: "Orbit", category: "SmartPhones", price: 94999, Stock: 5, picture: "fold", accent: "#ee6a4b",
    description: "Opens like a book into a screen the size of a paperback. Read on one half, write on the other.",
    highlights: ["Two screens' worth of room", "Three cameras", "Hinge tested for 200,000 folds"],
    specs: { Screen: "7.8-inch, folding", "Outer screen": "6.3-inch", Memory: "12 GB", Storage: "512 GB" }, tags: ["mobile", "android", "folding", "reading"],
  },
  {
    name: "Easy Teal Trousers", brand: "Thimble", category: "Bottom", sizes: WAISTS, price: 1999, Stock: 25, picture: "teal-trousers", shots: 2, accent: "#d9771f",
    description: "A stretchy waist, deep pockets and a colour that does the work for you. Smart enough for the office, soft enough for the sofa.",
    highlights: ["Stretchy waist", "Pockets a phone fits in", "No ironing"],
    specs: { Fabric: "Cotton blend", Waist: "Elastic", Care: "Machine wash" }, tags: ["trousers", "office", "comfortable"],
  },
  {
    name: "Orange Desk Lamp", brand: "Oakhouse", category: "Home", price: 3799, Stock: 17, picture: "lamp", accent: "#8fbfdc",
    description: "A sprung arm that stays exactly where you leave it, in the most cheerful orange we could find.",
    highlights: ["Stays where you put it", "Clamps to any desk", "Warm light"],
    specs: { Reach: "85 cm", Bulb: "E27, up to 40 W", Fits: "Desks up to 6 cm thick" }, tags: ["light", "desk", "study"],
  },
  {
    name: "Collar Denim Jacket", brand: "Thimble", category: "Attire", sizes: TOPS, price: 4299, oldPrice: 4999, Stock: 12, picture: "collar-denim", shots: 2, accent: "#1f2f4d",
    description: "Dark denim, a tan corduroy collar, and a striped lining only you know about.",
    highlights: ["Corduroy collar", "Warm striped lining", "Four pockets"],
    specs: { Outside: "Cotton denim", Lining: "Wool blend", Fit: "Regular" }, tags: ["denim", "jacket", "winter"],
  },
  {
    name: "Daybreak Backpack", brand: "Northline", category: "Bags", price: 6999, Stock: 10, picture: "backpack", shots: 2, accent: "#96493f",
    colors: [["Rosewood", "#a4584a", "rosewood"], ["Berry", "#7c2f45", "berry"]],
    description: "A soft leather backpack that opens wide. There's a pocket on each side for a bottle and an umbrella, and one in front for everything else.",
    highlights: ["Soft, thick leather", "Opens wide", "Fits a 14-inch laptop"],
    specs: { Volume: "18 litres", Material: "Leather", Weight: "1.3 kg" }, tags: ["leather", "work", "travel", "laptop"],
  },
  {
    name: "Cable Vest", brand: "Thimble", category: "Tops", sizes: TOPS, price: 2299, Stock: 17, picture: "cable-vest", shots: 2, accent: "#35573a",
    description: "Thick green cables, no sleeves, and warm exactly where you need it. Over a shirt in December, on its own by February.",
    highlights: ["Soft wool blend", "Thick cable knit", "Roomy fit"],
    specs: { Fabric: "Wool and cotton", Fit: "Roomy", Care: "Hand wash, dry flat" }, tags: ["knit", "winter", "jumper"],
  },
  {
    name: "Tiny TV Console", brand: "Pixelworks", category: "Gaming", price: 3499, Stock: 16, picture: "tiny-tv", accent: "#b5562f",
    description: "A telly the size of a mug, two gamepads and 300 small games inside. No internet, no updates, no waiting.",
    highlights: ["300 games built in", "Two gamepads", "Aerials are for show"],
    specs: { Screen: "3-inch", Players: "1 or 2", Power: "USB or 3 x AA" }, tags: ["retro", "games", "arcade", "gift"],
  },
  {
    name: "Nimbus Studio 16", brand: "Nimbus", category: "Laptop", price: 114999, Stock: 6, picture: "studio", accent: "#c3d63c",
    description: "Room for the whole timeline, and the power to play it back without a stutter. For photos, films, and anyone with forty tabs open.",
    highlights: ["True-to-life colours", "Quick with photos and film", "Card reader built in"],
    specs: { Screen: "16.2-inch, 3456 x 2160", Memory: "32 GB", Storage: "1 TB", Weight: "2.1 kg" }, tags: ["computer", "work", "photos", "design"],
  },
  {
    name: "Mango Sunglasses", brand: "Northline", category: "Accessories", price: 1299, oldPrice: 1599, Stock: 35, picture: "orange-shades", accent: "#5b2f8f",
    description: "Bright orange, very light, and impossible to lose on a beach towel.",
    highlights: ["Blocks all UV", "Matt orange frame", "Bends without breaking"],
    specs: { Frame: "Soft-touch plastic", Lens: "UV400", Weight: "24 g" }, tags: ["sun", "summer", "sport"],
  },
  {
    name: "Beach Day Camera", brand: "Lumen", category: "Camera", price: 899, Stock: 41, picture: "beach-camera", shots: 2, accent: "#2f7fe0",
    description: "A blue plastic camera for sand, salt and sticky fingers. One button, no screen, and a surprise when the film comes back.",
    highlights: ["Doesn't mind sand", "One button", "Load it again and again"],
    specs: { Film: "35 mm", Lens: "28 mm, always in focus", Weight: "120 g" }, tags: ["film", "summer", "travel", "gift"],
  },
  {
    name: "Midnight Dinner Jacket", brand: "Thimble", category: "Attire", sizes: TOPS, price: 8999, Stock: 7, picture: "navy-blazer", shots: 2, accent: "#20465a",
    description: "Midnight blue with a satin collar, for weddings, award nights and one very good dinner.",
    highlights: ["Satin collar", "Fully lined", "Room for a pocket square"],
    specs: { Outside: "Wool blend", Collar: "Satin", Fit: "Slim" }, tags: ["blazer", "wedding", "smart", "party"],
  },
  {
    name: "Orbit Mini", brand: "Orbit", category: "SmartPhones", price: 27999, Stock: 19, picture: "mini", accent: "#f4c62f",
    colors: [["Coral", "#ff6f61"], ["Ink", "#2c3242"], ["Mint", "#7fd6bd"]],
    description: "A phone you can use with one hand, in three colours that are hard to lose. It does what the big ones do, and fits the pocket you have.",
    highlights: ["Made for one hand", "A full day on a charge", "Two cameras"],
    specs: { Screen: "5.4-inch OLED", Memory: "8 GB", Storage: "128 GB", Weight: "141 g" }, tags: ["mobile", "android", "small"],
  },
  {
    name: "Teal Brogues", brand: "Hobnail", category: "Footwear", sizes: SHOES, price: 6499, oldPrice: 7999, Stock: 9, picture: "brogues", shots: 2, accent: "#1f9c8c",
    description: "Proper leather brogues in a green you won't see on anyone else's feet. Wear them with something quiet.",
    highlights: ["Can be resoled", "Leather inside and out", "Softens to your foot"],
    specs: { Upper: "Leather", Sole: "Stitched leather", Heel: "25 mm" }, tags: ["leather", "smart", "office", "wedding"],
  },
  {
    name: "Ember Headphones", brand: "Echo Lane", category: "Audio", price: 3499, Stock: 26, picture: "red-headphones", shots: 2, accent: "#c4242b",
    description: "Black outside, red inside, and a whole working week before they need a cable. They fold small enough for a coat pocket.",
    highlights: ["Folds flat", "40 hours on a charge", "Soft red cushions"],
    specs: { Type: "On-ear", Battery: "40 hours", Connection: "Bluetooth 5.3", Weight: "190 g" }, tags: ["music", "bluetooth", "travel"],
  },
  {
    name: "Oxford Shirt", brand: "Thimble", category: "Tops", sizes: TOPS, price: 1799, Stock: 46, picture: "oxford", shots: 2, accent: "#b98a55",
    colors: [["White", "#eef0f3"], ["Sky", "#a9c1ea"], ["Lilac", "#cdb4e0"]],
    description: "Soft cotton with a collar that behaves. White for interviews, blue for Tuesdays, lilac for when you feel like it.",
    highlights: ["Soft from the first wash", "Collar keeps its shape", "Irons in a minute"],
    specs: { Fabric: "Cotton", Fit: "Regular", Care: "Machine wash" }, tags: ["shirt", "office", "smart"],
  },
  {
    name: "Pastel Keyboard", brand: "Pixelworks", category: "Gaming", price: 5999, oldPrice: 6999, Stock: 17, picture: "pastel-keys", shots: 2, accent: "#d98f93",
    description: "Keys in the colours of sugared almonds, with the shortcuts printed on them for the days you forget.",
    highlights: ["Soft, quiet clicks", "Shortcuts on the keys", "Cable comes off"],
    specs: { Layout: "Full size", Connection: "USB-C", Weight: "890 g" }, tags: ["computer", "desk", "colour", "work"],
  },
  {
    name: "Studio Handbag", brand: "Thimble", category: "Bags", price: 4999, oldPrice: 5799, Stock: 11, picture: "peach-handbag", shots: 2, accent: "#d98a6c",
    description: "It stands up by itself, holds a notebook and a lunch, and has a long strap for when your hands are full.",
    highlights: ["Stands up by itself", "Long strap included", "Zip pocket on the side"],
    specs: { Size: "28 x 24 x 14 cm", Material: "Textured vegan leather", Weight: "740 g" }, tags: ["handbag", "work", "smart"],
  },
  {
    name: "Tide Smartwatch", brand: "Tideway", category: "Watches", price: 4999, oldPrice: 5999, Stock: 23, picture: "smartwatch", shots: 2, accent: "#7f8f8c",
    description: "The time in numbers you can read while running, your steps, and a week between charges. That's all it does, and that's plenty.",
    highlights: ["7 days on a charge", "Easy to read in the sun", "Safe to swim with"],
    specs: { Screen: "1.7-inch", Battery: "7 days", "Water resistance": "5 ATM", Strap: "Silicone" }, tags: ["sport", "running", "bluetooth"],
  },
  {
    name: "Haworthia in a Pot", brand: "Oakhouse", category: "Home", price: 549, Stock: 44, picture: "plant", accent: "#f0b59c",
    description: "A small striped plant that likes to be left alone. Water it twice a month and it's happy.",
    highlights: ["Hard to kill", "Pot included", "Fine with little sun"],
    specs: { Height: "18 cm", Water: "Twice a month", Light: "Bright, not direct" }, tags: ["green", "desk", "gift"],
  },
  {
    name: "Mint Joggers", brand: "Thimble", category: "Bottom", sizes: WAISTS, price: 1499, Stock: 37, picture: "mint-joggers", shots: 2, accent: "#ff9a84",
    description: "Soft cotton joggers with a drawstring, and cuffs at the ankle. For running, or for looking like you might.",
    highlights: ["Soft inside", "Drawstring waist", "Cuffs stay put"],
    specs: { Fabric: "Cotton blend", Waist: "Drawstring", Care: "Machine wash" }, tags: ["joggers", "sport", "running", "comfortable"],
  },
  {
    name: "Nimbus Flip 14", brand: "Nimbus", category: "Laptop", price: 74999, oldPrice: 82999, Stock: 9, picture: "flip-tent", accent: "#f07fa4",
    description: "Fold the keyboard out of the way and it stands up like a tent, for films in bed and recipes on the counter. Fold it back and it's a proper laptop again.",
    highlights: ["Folds all the way round", "Touch screen, pen in the box", "Soft, sand-coloured keys"],
    specs: { Screen: "14-inch, touch", Memory: "16 GB", Storage: "512 GB", Weight: "1.4 kg" }, tags: ["computer", "tablet", "study", "films"],
  },
  {
    name: "Three-Lens Cine Camera", brand: "Lumen", category: "Camera", price: 27999, Stock: 2, picture: "cine-camera", accent: "#8f2430",
    description: "A film camera from the days when changing the lens meant turning the front of the camera. For collectors, and for people who like a good mechanism.",
    highlights: ["Three lenses on one turret", "Winds up by hand", "Metal body"],
    specs: { Film: "8 mm", Lenses: "13, 25 and 38 mm", Weight: "1.4 kg" }, tags: ["film", "retro", "collector"],
  },
  {
    name: "Tall Clay Vase", brand: "Oakhouse", category: "Home", price: 1899, Stock: 21, picture: "vase", accent: "#e6b48f",
    colors: [["Clay", "#b45f3c", "clay"], ["Sage", "#6d8f68", "sage"], ["Ink", "#40557d", "ink"], ["Chalk", "#8e9099", "white"]],
    description: "A heavy hand-finished vase in four glazes. It looks right with one branch in it, or with nothing.",
    highlights: ["Hand finished", "Holds water", "Four glazes"],
    specs: { Height: "34 cm", Opening: "14 cm", Material: "Stoneware" }, tags: ["decor", "ceramic", "gift"],
  },
  {
    name: "Colour Cube", brand: "Pixelworks", category: "Gaming", price: 499, Stock: 58, picture: "cube", shots: 2, accent: "#d63a2a",
    description: "Six colours, 43 quintillion ways to get it wrong, and one way to get it right. It turns smoothly, so the speed is up to you.",
    highlights: ["Turns smoothly", "Fits a coat pocket", "No batteries, ever"],
    specs: { Size: "5.7 cm", Weight: "80 g", Age: "8 and up" }, tags: ["puzzle", "games", "gift", "travel"],
  },
  {
    name: "Orbit One Phone", brand: "Orbit", category: "SmartPhones", price: 32999, oldPrice: 36999, Stock: 15, picture: "phone", accent: "#3a4fe0",
    colors: [["Night", "#4a5670", "night"], ["Rose", "#b85a68", "rose"]],
    description: "A phone with a bright edge-to-edge screen, three cameras and a battery that lasts past dinner.",
    highlights: ["120 Hz screen", "Three cameras", "Charges in 40 minutes"],
    specs: { Screen: "6.5-inch OLED", Memory: "12 GB", Storage: "256 GB", Battery: "5,000 mAh" }, tags: ["mobile", "android"],
  },
  {
    name: "Conker Chelsea Boots", brand: "Hobnail", category: "Footwear", sizes: SHOES, price: 7499, Stock: 13, picture: "chelsea", shots: 2, accent: "#5b3a2a",
    description: "Dark brown leather, stretchy sides and a loop at the back. On in two seconds, off in one.",
    highlights: ["No laces", "Grips on wet floors", "Polishes up like new"],
    specs: { Upper: "Leather", Sole: "Rubber", Height: "Ankle" }, tags: ["leather", "boots", "smart", "winter"],
  },
  {
    name: "Marigold Socks", brand: "Thimble", category: "Accessories", price: 299, Stock: 120, picture: "socks", shots: 2, accent: "#e0a21e",
    description: "Ribbed cotton in the yellow of a wedding garland. One pair, until you come back for more.",
    highlights: ["Thick, soft rib", "Stays up all day", "One size, UK 5 to 10"],
    specs: { Fabric: "Cotton blend", Size: "UK 5 to 10", Care: "Machine wash" }, tags: ["socks", "gift", "colour"],
  },
  {
    name: "Needle Drop Record Player", brand: "Echo Lane", category: "Audio", price: 12999, Stock: 6, picture: "record-player", shots: 2, accent: "#0f5c66",
    description: "A teal case that closes like a suitcase, with a record player inside. Lower the needle, sit down, and turn it over after twenty minutes.",
    highlights: ["Closes and carries", "Speakers inside", "Plays all three sizes"],
    specs: { Speeds: "33, 45 and 78", Output: "Speakers, RCA, headphones", Weight: "2.9 kg" }, tags: ["music", "vinyl", "retro", "gift"],
  },
  {
    name: "Traveller's Suitcase", brand: "Northline", category: "Bags", price: 5999, Stock: 6, picture: "suitcase", accent: "#ee9a5e",
    description: "A hard case with a leather handle, two good clasps and stickers from places it has been. Room for three days, if you're strict.",
    highlights: ["Two metal clasps", "Leather handle", "Comes with its stickers"],
    specs: { Volume: "32 litres", Size: "55 x 38 x 16 cm", Weight: "3.1 kg" }, tags: ["travel", "retro", "luggage"],
  },
  {
    name: "Chunky Knit Jumper", brand: "Thimble", category: "Tops", sizes: TOPS, price: 2799, oldPrice: 3299, Stock: 22, picture: "knit-stack", shots: 2, accent: "#b8651b",
    colors: [["Oat", "#c9b299"], ["Bark", "#5a3a22"], ["Rust", "#b8651b"], ["Cream", "#e8dcc6"]],
    description: "Thick, warm and a little too big on purpose, in four colours that look like autumn.",
    highlights: ["Thick knit", "Made to be worn loose", "Gets softer"],
    specs: { Fabric: "Wool blend", Fit: "Loose", Care: "Hand wash, dry flat" }, tags: ["knit", "winter", "jumper", "sweater"],
  },
  {
    name: "Digital Steel Watch", brand: "Risto", category: "Watches", price: 1999, oldPrice: 2499, Stock: 26, picture: "digital-watch", accent: "#73b7e4",
    description: "The steel digital watch everyone's uncle had. Time, date, alarm, a green light, and a battery you'll forget about for years.",
    highlights: ["Battery lasts about 7 years", "Alarm and stopwatch", "Steel strap"],
    specs: { Case: "34 mm steel", Battery: "7 years", "Water resistance": "3 ATM" }, tags: ["retro", "everyday"],
  },
  {
    name: "Yellow Raincoat", brand: "Northline", category: "Attire", sizes: TOPS, price: 2499, Stock: 29, picture: "raincoat", shots: 2, accent: "#c9a800",
    description: "The brightest thing on a grey street. The hood stays up in the wind, and the seams don't let anything in.",
    highlights: ["Fully waterproof", "Hood that stays up", "Packs into its own pocket"],
    specs: { Outside: "Coated polyester", Seams: "Taped", Fit: "Loose" }, tags: ["rain", "monsoon", "outdoor", "jacket"],
  },
  {
    name: "Olive Linen Trousers", brand: "Thimble", category: "Bottom", sizes: WAISTS, price: 2499, Stock: 18, picture: "olive-trousers", shots: 2, accent: "#7d7748",
    description: "Light linen that creases, and looks better for it. Made for hot afternoons and slow trains.",
    highlights: ["Cool in the heat", "Creases on purpose", "Cropped at the ankle"],
    specs: { Fabric: "Linen", Fit: "Straight", Care: "Machine wash, cold" }, tags: ["trousers", "linen", "summer", "travel"],
  },
  {
    name: "Every Colour Hoodie", brand: "Thimble", category: "Tops", sizes: TOPS, price: 1999, oldPrice: 2499, Stock: 60, picture: "rainbow-tees", shots: 2, accent: "#b3262e",
    colors: [["Plum", "#5e1f38"], ["Red", "#b3262e"], ["Orange", "#d9692b"], ["Leaf", "#6d9a3a"], ["Mustard", "#d79a2b"], ["Sky", "#9cc1e6"], ["Pink", "#eaa6ad"]],
    description: "The same soft hoodie in seven colours. Pick one, or work your way along the rail.",
    highlights: ["Seven colours", "Brushed inside", "Pocket for both hands"],
    specs: { Fabric: "Cotton blend", Fit: "Regular", Care: "Machine wash" }, tags: ["hoodie", "sweatshirt", "everyday", "colour"],
  },
  {
    name: "Engraved Pocket Watch", brand: "Tideway", category: "Watches", price: 7499, Stock: 4, picture: "pocket-watch", accent: "#174438",
    description: "An engraved case, Roman numerals and a crown you wind each morning. It asks for ten seconds a day and gives them back.",
    highlights: ["Winds by hand", "Engraved all over", "Roman numerals"],
    specs: { Case: "46 mm, bronze tone", Movement: "Hand-wound", Runs: "36 hours" }, tags: ["retro", "gift", "collector"],
  },
  {
    name: "Block Party Boombox", brand: "Echo Lane", category: "Audio", price: 8999, Stock: 7, picture: "boombox", accent: "#f08fae",
    description: "Two big speakers, a tape deck, a radio and a handle. It comes with someone's old stickers, which we left on.",
    highlights: ["Plays tapes and radio", "Two 20 W speakers", "A proper handle"],
    specs: { Power: "40 W", Plays: "Cassette, FM, AM", Weight: "4.2 kg" }, tags: ["retro", "music", "speaker", "party"],
  },
  {
    name: "Beige Box Laptop", brand: "Nimbus", category: "Laptop", price: 14999, Stock: 3, picture: "laptop", accent: "#a99fdc",
    description: "A working laptop from the nineties: thick keys, a trackball and a floppy drive. It won't join a video call, and that's the point.",
    highlights: ["Deep, loud keys", "Built-in trackball", "No notifications"],
    specs: { Screen: "10.4-inch", Memory: "16 MB", Storage: "810 MB", Weight: "2.9 kg" }, tags: ["retro", "collector", "computer"],
  },
  {
    name: "Teak Armchair", brand: "Oakhouse", category: "Home", price: 24999, oldPrice: 28999, Stock: 4, picture: "armchair", accent: "#d99a26",
    description: "A straight wooden frame with two thick black cushions. It looks light, and holds you like it isn't.",
    highlights: ["Solid teak frame", "Cushions come off to clean", "No tools needed"],
    specs: { Frame: "Teak", Seat: "Leather", Size: "66 x 74 x 80 cm" }, tags: ["furniture", "leather", "wood"],
  },
  {
    name: "Window VR Headset", brand: "Pixelworks", category: "Gaming", price: 27999, Stock: 7, picture: "vr-headset", shots: 2, accent: "#8b8f99",
    description: "Put it on and the walls go away. There's nothing to plug in, and it warns you before you meet the coffee table.",
    highlights: ["No cables, no computer", "Warns you near furniture", "Fits over glasses"],
    specs: { Storage: "128 GB", Battery: "2 to 3 hours", Weight: "503 g" }, tags: ["games", "virtual reality"],
  },
  {
    name: "Bush Hat", brand: "Northline", category: "Accessories", price: 1199, Stock: 33, picture: "hat", accent: "#6d7f35",
    description: "A soft cotton hat with a wide brim. It folds into a pocket and comes out looking the same.",
    highlights: ["Wide brim", "Folds flat", "Side vents"],
    specs: { Fabric: "Cotton canvas", Brim: "7 cm", Care: "Hand wash" }, tags: ["travel", "sun", "outdoor"],
  },
  {
    name: "Lemon Canvas Shoes", brand: "Strato", category: "Footwear", sizes: SHOES, price: 2299, Stock: 34, picture: "canvas-shoe", shots: 2, accent: "#d9b92e",
    description: "Pale yellow canvas on a thick white sole. The shoe version of opening a window.",
    highlights: ["Light canvas", "Thick, springy sole", "Easy to wash"],
    specs: { Upper: "Cotton canvas", Sole: "Rubber", "Best for": "Summer" }, tags: ["sneakers", "summer", "canvas"],
  },
  {
    name: "Raw Indigo Jeans", brand: "Thimble", category: "Bottom", sizes: WAISTS, price: 3499, Stock: 21, picture: "dark-jeans", shots: 2, accent: "#2c4250",
    description: "Dark, stiff and never washed. Wear them for a year and the creases will be yours and nobody else's. The belt stays with us.",
    highlights: ["Heavy raw denim", "Fades to fit you", "Turn-ups included"],
    specs: { Fabric: "Cotton denim", Fit: "Straight", Care: "Rarely, and cold" }, tags: ["jeans", "denim", "everyday"],
  },
  {
    name: "Road Jacket", brand: "Hobnail", category: "Attire", sizes: TOPS, price: 11999, oldPrice: 13999, Stock: 5, picture: "biker", shots: 2, accent: "#3a3a3e",
    description: "Heavy black leather with a slanted zip and snaps where you want them. Stiff for a month, then yours for life.",
    highlights: ["Thick, real leather", "Slanted zip keeps wind out", "Three zip pockets"],
    specs: { Outside: "Leather", Lining: "Cotton", Fit: "Close" }, tags: ["leather", "jacket", "motorbike"],
  },
  {
    name: "Garden Boots", brand: "Northline", category: "Footwear", sizes: SHOES, price: 1799, Stock: 27, picture: "boots", accent: "#f39ab0",
    description: "Tall green rubber boots for monsoon lanes, muddy gardens and jumping in puddles on purpose.",
    highlights: ["Fully waterproof", "Deep grip", "Rinse clean"],
    specs: { Material: "Natural rubber", Height: "36 cm", Lining: "Cotton" }, tags: ["rain", "monsoon", "outdoor"],
  },
  {
    name: "Little Ukulele", brand: "Echo Lane", category: "Audio", price: 3299, Stock: 14, picture: "ukulele", accent: "#1f9a92",
    description: "Four strings and a warm wooden sound. Most people can play a whole song on it by the end of the first weekend.",
    highlights: ["Easy to start on", "Solid wood top", "Fits in a cabin bag"],
    specs: { Size: "Soprano, 53 cm", Top: "Mahogany", Strings: "4, nylon" }, tags: ["music", "instrument", "gift"],
  },
  {
    name: "Player One Gamepad", brand: "Pixelworks", category: "Gaming", price: 1499, Stock: 38, picture: "gamepad", accent: "#dc3f35",
    description: "Six buttons, one cross and nothing else to learn. Hand it to anyone and they know what to do.",
    highlights: ["No cable", "40 hours on a charge", "Clicky buttons"],
    specs: { Connection: "Bluetooth 5.0", Battery: "40 hours", Weight: "95 g" }, tags: ["retro", "games", "controller"],
  },
  {
    name: "Washing Line Sweatshirt", brand: "Thimble", category: "Tops", sizes: TOPS, price: 1699, Stock: 31, picture: "peach-hoodie", shots: 2, accent: "#5f93a3",
    description: "Peach cotton that feels like it dried in the sun. There's a small 2 on the chest, and nobody knows why.",
    highlights: ["Soft from day one", "Doesn't shrink", "Mysterious 2"],
    specs: { Fabric: "Cotton", Fit: "Regular", Care: "Machine wash" }, tags: ["sweatshirt", "everyday", "summer"],
  },
  {
    name: "Twin Bell Alarm Clock", brand: "Oakhouse", category: "Home", price: 1299, Stock: 29, picture: "clock", accent: "#5fb39b",
    description: "Two bells and a hammer. You'll be up on the first ring, and so will next door.",
    highlights: ["Really loud", "Glowing hands", "Keeps your phone out of the bedroom"],
    specs: { Size: "12 cm", Battery: "1 x AA", Alarm: "Two metal bells" }, tags: ["retro", "bedroom", "gift"],
  },
  {
    name: "Sunset Aviators", brand: "Northline", category: "Accessories", price: 2299, oldPrice: 2899, Stock: 24, picture: "sunglasses", accent: "#f2bd1d",
    description: "Light metal frames with lenses that go from pink to violet. Full sun protection, and a better-looking evening.",
    highlights: ["Blocks all UV", "Mirror lenses", "Weighs 26 g"],
    specs: { Frame: "Steel", Lens: "UV400", Weight: "26 g" }, tags: ["sun", "travel", "summer"],
  },
  {
    name: "Curve Game Console", brand: "Pixelworks", category: "Gaming", price: 21999, Stock: 8, picture: "console", accent: "#5340d8",
    description: "A living-room console with a curved top and one big button on the front. Press it, sit down, play.",
    highlights: ["Plays discs and downloads", "Quiet fan", "Two gamepads at once"],
    specs: { Storage: "1 TB", Output: "4K, 60 frames a second", Size: "31 x 24 x 8 cm" }, tags: ["games", "tv"],
  },
  {
    name: "Summit Bottle", brand: "Northline", category: "Accessories", price: 999, Stock: 52, picture: "bottle", accent: "#145a5e",
    description: "A steel bottle with a grippy base. Cold for a day, hot through a night, and it survives being dropped down a hill.",
    highlights: ["Cold for 24 hours", "Hot for 12", "Doesn't leak"],
    specs: { Volume: "750 ml", Material: "Steel", Weight: "340 g" }, tags: ["travel", "outdoor", "sport"],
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
  {
    name: "Loud colours only", slug: "loud-colours-only", accent: "#b3266e", position: 60,
    line: "Beige had its turn.",
    story: "One of these is enough to change an outfit. All of them at once is a decision, and we'd like to see it.",
    products: ["Carnival Camera", "Cream Soda Sunglasses", "Easy Teal Trousers", "Marigold Socks", "Bouquet Boots", "Every Colour Hoodie", "Cherry Watch", "Button Wallet", "Colour Cube", "Mango Sunglasses"],
  },
  {
    name: "Monday desk", slug: "monday-desk", accent: "#2f5fd0", position: 70,
    line: "Make the chair jealous.",
    story: "A screen that's kind to your eyes, keys that are kind to your ears, and one plant that asks for nothing. The rest of the week can wait.",
    products: ["Nimbus Studio 16", "Orange Desk Lamp", "Pastel Keyboard", "Haworthia in a Pot", "Ember Headphones", "Nimbus Air 13", "Woven Speaker", "Twin Bell Alarm Clock"],
  },
  {
    name: "Out in the rain", slug: "out-in-the-rain", accent: "#7a6a12", position: 80,
    line: "Puddles are for walking through.",
    story: "The coat goes on top, the boots go underneath, and the camera is happy with sand, salt and splashes.",
    products: ["Yellow Raincoat", "Garden Boots", "Beach Day Camera", "Daybreak Backpack", "Conker Chelsea Boots", "Tide Smartwatch", "Cable Vest"],
  },
];

const views = (picture, shots) =>
  Array.from({ length: shots }, (_, i) => {
    const file = `${picture}-${"abc"[i]}.webp`;
    return { public_id: `samples/${file}`, url: `/shop/${file}` };
  });

// A colour with a file name of its own has its own photos. Without one, the photos show every colour.
const toProduct = ({ picture, colors = [], shots = SHOTS, turn, specs, ...product }) => {
  const files = colors.map(([, , file]) => file).filter(Boolean);
  return {
    ...product,
    specs: Object.entries(specs).map(([label, value]) => ({ label, value })),
    colors: colors.map(([name, hex, file], i) => ({ name, hex, picture: file ? i * shots : 0 })),
    images: files.length ? files.flatMap((file) => views(`${picture}-${file}`, shots)) : views(picture, shots),
    ...(turn && { turn: { folder: `/shop/turn/${turn === true ? picture : turn}`, frames: TURN } }),
  };
};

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
