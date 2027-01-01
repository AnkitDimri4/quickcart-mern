// A shop that's been busy for two months, made up around a copy of what the real one sells (shop.json). The same dice
// fall every time, so everybody sees the same orders, and they're always just as fresh.
import totals from "../utils/totals";
import copy from "./shop.json";

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
const MONTHS = 60 * DAY;

// None of them exists. Nobody can have an address at example.com, and these phone numbers are kept free for films, or
// can't be dialled at all.
const PEOPLE = [
  ["Rohan Mehta", "14 Lake View Road", "Pune", "Maharashtra", "IN", "411001", "12345 67801"],
  ["Fatima Sheikh", "Flat 4, Hill View", "Mumbai", "Maharashtra", "IN", "400050", "12345 67802"],
  ["Meera Iyer", "18 Temple Street", "Chennai", "Tamil Nadu", "IN", "600004", "12345 67803"],
  ["Daniel Costa", "12 Rua das Flores", "Lisbon", "", "PT", "1200-192", "000 000 001"],
  ["Kabir Nair", "22 Harbour Lane", "Kochi", "Kerala", "IN", "682001", "12345 67804"],
  ["Ananya Bose", "7 College Row", "Kolkata", "West Bengal", "IN", "700009", "12345 67805"],
  ["Emily Carter", "48 Maple Street", "Toronto", "Ontario", "CA", "M4C 1A1", "+1 416 555 0143"],
  ["Arjun Shetty", "9 Garden Road", "Bengaluru", "Karnataka", "IN", "560025", "12345 67806"],
  ["Lukas Weber", "5 Gartenstrasse", "Berlin", "", "DE", "10115", "030 23125 014"],
  ["Ishita Sen", "12 Riverside", "Guwahati", "Assam", "IN", "781001", "12345 67807"],
  ["Farhan Ali", "27 Station Road", "Lucknow", "Uttar Pradesh", "IN", "226001", "12345 67808"],
  ["Mia Tanaka", "3-2-1 Nakameguro", "Tokyo", "", "JP", "153-0061", "000 000 002"],
  ["Harpreet Gill", "40 Canal Road", "Ludhiana", "Punjab", "IN", "141001", "12345 67809"],
  ["Oliver Hughes", "17 Station Approach", "Leeds", "", "GB", "LS1 4DY", "0113 496 0123"],
  ["Zoya Khan", "5 Old City Road", "Bhopal", "Madhya Pradesh", "IN", "462001", "12345 67810"],
  ["Noah Smith", "221 Pine Avenue", "Portland", "Oregon", "US", "97205", "+1 503 555 0142"],
  ["Tenzin Dolma", "2 Monastery Road", "Gangtok", "Sikkim", "IN", "737101", "12345 67811"],
  ["Chloe Martin", "6 Rue du March\u00e9", "Lyon", "", "FR", "69002", "01 99 00 12 34"],
  ["Dev Chauhan", "3 Fort Road", "Jaipur", "Rajasthan", "IN", "302001", "12345 67812"],
  ["Lakshmi Menon", "8 Beach Road", "Thiruvananthapuram", "Kerala", "IN", "695001", "12345 67813"],
  // These three only have an account
  ["Nikhil Verma", "31 Mall Road", "Shimla", "Himachal Pradesh", "IN", "171001", "12345 67814"],
  ["Amara Okafor", "10 Marina Road", "Lagos", "", "NG", "101241", "000 000 003"],
  ["Om Joshi", "6 Market Yard", "Nashik", "Maharashtra", "IN", "422001", "12345 67815"],
];
const ONLY_LOOKING = 3;
const HOME = ["Asha Rao", "1 Clock Tower Road", "Dehradun", "Uttarakhand", "IN", "248001", "12345 67800"];

// The thing, who says it, how many stars, how many days ago, what they say, and what the shop answered
const REVIEWS = [
  ["Halo Headphones", "Daniel Costa", 5, 1, "I wear them on the train. Yesterday I missed my stop, which is the best review I can give."],
  ["Night Shift Backpack", "Meera Iyer", 4, 3, "Fits a laptop, a lunch and a rain jacket. Not a second pair of shoes."],
  ["Sunset Aviators", "Noah Smith", 1, 4, "One glass had a scratch when I opened the box."],
  ["Drift Runners", "Arjun Shetty", 5, 6, "Eleven kilometres on the first day, and no blisters."],
  ["Captain's Lounge Chair", "Emily Carter", 5, 9, "The cat took it. I'm thinking about a second one.", "Tell us when the cat wants a footrest."],
  ["Engraved Pocket Watch", "Lukas Weber", 3, 12, "Beautiful, but quieter than I hoped. I wanted to hear it tick."],
  ["Every Colour Hoodie", "Ishita Sen", 5, 15, "Bought the plum one. My sister took it. Bought the plum one again."],
  ["Raw Indigo Jeans", "Farhan Ali", 2, 18, "A size smaller than I expected.", "Sorry, Farhan. They do run small, and the page says so now."],
  ["Road Jacket", "Harpreet Gill", 5, 22, "A whole monsoon on the bike, and I was dry under it."],
  ["Player One Gamepad", "Kabir Nair", 4, 26, "Just like the one my brother broke in 1996."],
  ["Rangefinder 35", "Mia Tanaka", 5, 31, "I bought it for one trip, took 36 pictures and kept every one."],
  ["Halo Headphones", "Zoya Khan", 4, 35, "Great sound. I'd like a case to go with them."],
  ["Needle Drop Record Player", "Ananya Bose", 5, 37, "My father's records sound like his kitchen again.", "That made our day. Thank you, Ananya."],
  ["Garden Boots", "Oliver Hughes", 4, 45, "It rains here, so these are my work shoes now."],
  ["Tide Smartwatch", "Chloe Martin", 3, 52, "A good screen, but it wants a plug every second night."],
];

// Hours between the newest orders, so there's always something to pack. Before that they come once or twice a day.
const LATELY = [0.4, 3, 6.5, 6, 5, 9, 12];

// Always the same numbers between 0 and 1, one after the other
const dice = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const isoOf = (time) => new Date(time).toISOString();
const placeOf = ([, address, city, state, country, pinCode, phoneNo]) => ({ address, city, state, country, pinCode, phoneNo });

// What an order looks like once it's paid
export const makeOrder = ({ _id, user, orderItems, shippingInfo, at }) => {
  const { subtotal, tax, shippingCharges, totalPrice } = totals(orderItems);
  return {
    _id,
    user,
    shippingInfo,
    orderItems,
    itemsPrice: subtotal,
    taxPrice: tax,
    shippingPrice: shippingCharges,
    totalPrice,
    paymentInfo: { id: `pi_${_id}`, status: "succeeded" },
    paidAt: isoOf(at),
    createdAt: isoOf(at),
    orderStatus: "Processing",
    stockTaken: true,
  };
};

// The average and the count of a product's reviews
export const rate = (product, reviews) => {
  const stars = reviews.filter((review) => review.product === product._id).map(({ rating }) => rating);
  product.numOfReviews = stars.length;
  product.ratings = stars.length ? Math.round((stars.reduce((sum, one) => sum + one, 0) / stars.length) * 10) / 10 : 0;
};

const makeShop = (since) => {
  const roll = dice(1837); // of a few thousand, these dice gave the most ordinary two months
  const newId = () => Array.from({ length: 24 }, () => Math.floor(roll() * 16).toString(16)).join("");

  const products = copy.products.map(({ images, ...product }) => ({
    oldPrice: null,
    description: "",
    highlights: [],
    specs: [],
    colors: [],
    sizes: [],
    tags: [],
    featured: false,
    ...product,
    images: images.map((url) => ({ url })),
  }));
  const collections = copy.collections.map((collection) => ({ ...collection, products: [...collection.products], hidden: false }));

  const account = ([name, ...rest]) => ({
    _id: newId(),
    name,
    email: `${name.toLowerCase().replace(/ /g, ".")}@example.com`,
    role: "user",
    avatar: { url: "" },
    createdAt: isoOf(since - (4 + roll() * 300) * DAY),
    place: placeOf([name, ...rest]),
  });
  const me = { ...account(HOME), role: "admin", createdAt: isoOf(since - 420 * DAY), demo: true };
  const people = PEOPLE.map(account);
  people[people.length - 1].role = "admin"; // Om works here too
  const customers = people.slice(0, -ONLY_LOOKING);

  // Small things sell more often than big ones, some things are simply loved, and the dearest ones only get looked at
  const likes = products.map(({ price }) => (price > 70000 ? 0 : (0.15 + roll() ** 3) / price ** 0.45));
  const allLikes = likes.reduce((sum, like) => sum + like, 0);
  const pick = () => {
    let left = roll() * allLikes;
    return products[likes.findIndex((like) => (left -= like) <= 0)] || products[0];
  };
  const line = () => {
    const { _id: product, name, price, images, colors, sizes } = pick();
    const colour = colors[Math.floor(roll() * colors.length)];
    const size = sizes[Math.floor(roll() * sizes.length)];
    return {
      _id: newId(),
      product,
      name,
      price,
      quantity: price < 2500 && roll() < 0.3 ? 2 : 1,
      image: (images[colour?.picture] || images[0]).url,
      ...(colour && { color: colour.name }),
      ...(size && { size }),
    };
  };
  const basket = () => {
    const lines = Array.from({ length: roll() < 0.68 ? 1 : roll() < 0.75 ? 2 : 3 }, line);
    return lines.filter(({ product }, i) => lines.findIndex((other) => other.product === product) === i);
  };
  const orderAt = (at, who) =>
    makeOrder({ _id: newId(), user: who._id, orderItems: basket(), shippingInfo: who.place, at });

  // From now back to two months ago. It takes a day to pack an order, and two or three more until it arrives.
  const orders = [];
  for (let at = since - LATELY[0] * HOUR, n = 1; at > since - MONTHS; n++) {
    const who = [2, 9, 21, 38].includes(n) ? me : customers[Math.floor(roll() ** 1.5 * customers.length)];
    const order = orderAt(at, who);
    const shipped = at + (20 + roll() * 8) * HOUR;
    const delivered = shipped + (40 + roll() * 40) * HOUR;
    if (shipped < since) Object.assign(order, { orderStatus: "Shipped", shippedAt: isoOf(shipped) });
    if (delivered < since) Object.assign(order, { orderStatus: "Delivered", deliveredAt: isoOf(delivered) });
    orders.push(order);
    at -= (LATELY[n] || (at > since - MONTHS / 2 ? 6 + roll() * 16 : 8 + roll() * 24)) * HOUR;
  }
  // Nobody ordered before they had an account
  orders.forEach(({ user, createdAt }) => {
    const buyer = people.find(({ _id }) => _id === user);
    if (buyer?.createdAt > createdAt) buyer.createdAt = isoOf(Date.parse(createdAt) - (1 + roll() * 30) * HOUR);
  });

  const reviews = REVIEWS.map(([thing, name, rating, days, comment, answer]) => ({
    _id: newId(),
    product: products.find((product) => product.name === thing)._id,
    user: people.find((one) => one.name === name)._id,
    name,
    rating,
    comment,
    createdAt: isoOf(since - days * DAY - roll() * 9 * HOUR),
    ...(answer && { answer, answeredAt: isoOf(since - (days - 1) * DAY) }),
  }));
  products.forEach((product) => rate(product, reviews));

  return {
    since,
    newId,
    products,
    collections,
    people: [me, ...people],
    me,
    orders,
    reviews,
    saved: ["Rangefinder 35", "Orange Desk Lamp", "Bouquet Boots"].map((thing) => products.find(({ name }) => name === thing)._id),
    // While somebody looks on, a new order comes in now and then
    nextOrder: since + 45 * 1000,
    orderNow: () => orderAt(Date.now() - 2000, customers[Math.floor(roll() * customers.length)]),
  };
};

export default makeShop;
