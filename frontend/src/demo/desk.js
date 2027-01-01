// Answers in the place of the shop's server while somebody looks around (session.js). It knows the same addresses and
// gives the same answers as backend/routes, from the made-up shop in makeShop.js. Whatever it doesn't know is refused:
// nothing is ever passed on.
import { CATEGORIES, edgeOf } from "../utils/catalog";
import { INDIA, STEPS } from "../utils/office";
import { lookingSince } from "./session";
import makeShop, { makeOrder, rate } from "./makeShop";

const DAY = 24 * 60 * 60 * 1000;
const PER_PAGE = 13;
const MOST = 9999; // of one product in stock

let open = null;
const theShop = () => {
  if (open?.since !== lookingSince()) open = makeShop(lookingSince());
  return open;
};

const refuse = (message, status = 400) => Object.assign(new Error(message), { status });
const find = (list, id, missing) => {
  const found = list.find(({ _id }) => _id === id);
  if (!found) throw refuse(missing, 404);
  return found;
};
const remove = (list, one) => list.splice(list.indexOf(one), 1);
const now = () => new Date().toISOString();

// ---- What everybody may see ----

const newest = (a, b) => (b.createdAt > a.createdAt) - (b.createdAt < a.createdAt);
const SORTS = {
  featured: (a, b) => b.featured - a.featured || newest(a, b),
  newest,
  "price-low": (a, b) => a.price - b.price,
  "price-high": (a, b) => b.price - a.price,
  rating: (a, b) => b.ratings - a.ratings || b.numOfReviews - a.numOfReviews,
};

const listProducts = ({ products }, { query }) => {
  const words = (query.keyword || "").toLowerCase().split(/\s+/).filter(Boolean);
  const inRange = (value, name) => value >= (query[`${name}[gte]`] || 0) && value <= (query[`${name}[lte]`] || Infinity);
  const found = products
    .filter(({ name, brand, category, tags }) => words.every((word) => [name, brand, category, ...tags].some((text) => text?.toLowerCase().includes(word))))
    .filter(({ category }) => !CATEGORIES.some(({ value }) => value === query.category) || category === query.category)
    .filter(({ price, ratings }) => inRange(price, "price") && inRange(ratings, "ratings"))
    .filter(({ colors }) => !query.colours || colors.length > 1)
    .filter(({ oldPrice }) => !query.offers || oldPrice > 0)
    .sort(SORTS[query.sort] || SORTS.featured);
  const from = (Math.max(1, Number(query.page) || 1) - 1) * PER_PAGE;
  return {
    products: found.slice(from, from + PER_PAGE),
    productsCount: products.length,
    filteredProductsCount: found.length,
    resultPerPage: PER_PAGE,
  };
};

// Everything in short, for the search that answers while you type
const finds = ({ products, collections }) => ({
  products: [...products]
    .sort(SORTS.featured)
    .map(({ _id, name, brand, category, tags, price, oldPrice, Stock, images }) => ({ _id, name, brand, category, tags, price, oldPrice, Stock, image: images[0]?.url })),
  collections: inOrder(collections).filter(({ hidden }) => !hidden).map(({ slug, name }) => ({ slug, name })),
});

const listKinds = ({ products }) => ({
  kinds: CATEGORIES.map(({ value }) => {
    const all = products.filter(({ category }) => category === value).sort(SORTS.featured);
    return { category: value, count: all.length, example: all[0] };
  }).filter(({ count }) => count),
});

const inOrder = (collections) => [...collections].sort((a, b) => a.position - b.position);
const filled = ({ products }, collection) => ({
  ...collection,
  products: collection.products.map((id) => products.find(({ _id }) => _id === id)).filter(Boolean),
});
const listCollections = (shop) => ({
  collections: inOrder(shop.collections)
    .filter(({ hidden }) => !hidden)
    .map((collection) => filled(shop, collection))
    .filter(({ products }) => products.length)
    .map(({ products, story, ...collection }) => ({
      ...collection,
      count: products.length,
      cover: products.slice(0, 8).map(({ _id, name, price, accent, images }) => ({ _id, name, price, accent, image: images[0] })),
    })),
});
const oneCollection = (shop, { params }) => {
  const collection = shop.collections.find(({ slug, hidden }) => slug === params.slug && !hidden);
  if (!collection) throw refuse("Collection not found", 404);
  return { collection: filled(shop, collection) };
};

const reviewsOf = ({ reviews }, id) => reviews.filter(({ product }) => product === id).sort((a, b) => newest(b, a));
const oneProduct = (shop, { params }) => ({
  product: { ...find(shop.products, params.id, "Product not found"), reviews: reviewsOf(shop, params.id) },
});

// ---- The owner's own account ----

const savedOf = ({ saved, products }) => ({ products: saved.map((id) => products.find(({ _id }) => _id === id)).filter(Boolean) });
const keep = (add) => (shop, { params }) => {
  const others = shop.saved.filter((id) => id !== params.id);
  shop.saved = add ? [params.id, ...others] : others;
  return savedOf(shop);
};

const review = (shop, { body }) => {
  const product = find(shop.products, body.productId, "Product not found");
  const mine = shop.reviews.find(({ user, product: id }) => user === shop.me._id && id === product._id);
  const said = { rating: Number(body.rating), comment: body.comment };
  if (mine) Object.assign(mine, said);
  else shop.reviews.push({ _id: shop.newId(), product: product._id, user: shop.me._id, name: shop.me.name, createdAt: now(), ...said });
  rate(product, shop.reviews);
};

// Nobody pays while they look around. What's in the basket waits here until the order is placed.
const startPaying = (shop, { body }) => {
  shop.basket = body.items.map(({ product: id, quantity, size, color }) => {
    const { name, price, images, colors } = find(shop.products, id, "Product not found");
    const image = images[colors.find((colour) => colour.name === color)?.picture] || images[0];
    return { _id: shop.newId(), product: id, name, price, quantity, image: image.url, ...(size && { size }), ...(color && { color }) };
  });
  return { client_secret: "look_secret_around" };
};

const takeStock = ({ products }, { orderItems }) =>
  orderItems.forEach(({ product: id, quantity }) => {
    const product = products.find(({ _id }) => _id === id);
    if (product) product.Stock = Math.max(0, product.Stock - quantity);
  });
const placeOrder = (shop, { body }) => {
  if (!shop.basket) throw refuse("An order can only be saved once it's paid");
  const order = makeOrder({ _id: shop.newId(), user: shop.me._id, orderItems: shop.basket, shippingInfo: body.shippingInfo, at: Date.now() });
  shop.orders.unshift(order);
  takeStock(shop, order);
  shop.basket = null;
  return { order };
};

// ---- Orders ----

const withBuyer = ({ people }, { user, ...order }) => {
  const buyer = people.find(({ _id }) => _id === user);
  return { ...order, user: buyer ? { _id: buyer._id, name: buyer.name, email: buyer.email } : null };
};

const allOrders = (shop) => ({
  totalAmount: shop.orders.reduce((sum, { totalPrice }) => sum + totalPrice, 0),
  orders: [...shop.orders].sort(newest).map((order) => withBuyer(shop, order)),
});

const moveOn = (shop, { params, body }) => {
  const order = find(shop.orders, params.id, "Order not found with this Id");
  const { next } = STEPS[order.orderStatus];
  if (body.status !== next) throw refuse(next ? `The next step for this order is ${next}` : "You have already delivered this order");
  order.orderStatus = next;
  order[next === "Shipped" ? "shippedAt" : "deliveredAt"] = now();
  return { order };
};

const deleteOrder = (shop, { params }) => {
  const order = find(shop.orders, params.id, "Order not found with this Id");
  remove(shop.orders, order);
  if (order.orderStatus !== "Processing") return;
  order.orderItems.forEach(({ product: id, quantity }) => {
    const product = shop.products.find(({ _id }) => _id === id);
    if (product) product.Stock += quantity; // it was never sent, so it can be sold again
  });
};

// What the back office shows at a glance, worked out as in backend/controllers/numbersController.js
const dayOf = (time) => new Date(time + INDIA).toISOString().slice(0, 10);
const numbers = (shop) => {
  const { orders, products, people } = shop;
  const today = Date.parse(dayOf(Date.now())) - INDIA;
  const days = Array.from({ length: 60 }, (_, i) => ({ day: dayOf(today - (59 - i) * DAY), sum: 0, orders: 0 }));
  const sold = new Map();

  orders.forEach(({ createdAt, totalPrice, orderItems }) => {
    const at = days.findIndex(({ day }) => day === dayOf(Date.parse(createdAt)));
    if (at < 0) return;
    days[at].sum += totalPrice;
    days[at].orders += 1;
    if (at < 30) return;
    orderItems.forEach(({ product, name, image, price, quantity }) => {
      const line = sold.get(product) || { product, name, image, sold: 0, sum: 0 };
      sold.set(product, { ...line, sold: line.sold + quantity, sum: line.sum + price * quantity });
    });
  });

  const lines = [...sold.values()];
  const best = new Set([
    ...lines.sort((a, b) => b.sold - a.sold || b.sum - a.sum).slice(0, 5),
    ...lines.sort((a, b) => b.sum - a.sum).slice(0, 5),
  ]);
  const waiting = orders.filter(({ orderStatus }) => orderStatus === "Processing");
  const low = products
    .filter(({ Stock }) => Stock <= 5)
    .map(({ _id, name, images, Stock }) => ({ _id, name, image: images[0]?.url, Stock, sold: sold.get(_id)?.sold || 0 }))
    .sort((a, b) => a.Stock / a.sold - b.Stock / b.sold || b.sold - a.sold || a.Stock - b.Stock);

  return {
    days,
    best: [...best].map((line) => ({ ...line, Stock: products.find(({ _id }) => _id === line.product)?.Stock ?? null })),
    toPack: waiting.length,
    first: [...waiting].sort((a, b) => newest(b, a)).slice(0, 4).map((order) => withBuyer(shop, order)),
    onTheWay: orders.filter(({ orderStatus }) => orderStatus === "Shipped").length,
    nearlyGone: low.slice(0, 8),
    nearlyGoneCount: low.length,
    products: products.length,
    people: people.length,
  };
};

// ---- Products ----

// The form sends text: one thing per line, or with commas between them
const lines = (text) => text.split("\n").map((line) => line.trim()).filter(Boolean);
const listed = (text) => [...new Set(text.split(",").map((one) => one.trim()).filter(Boolean))];
const READ = {
  name: String,
  brand: String,
  category: String,
  description: String,
  accent: String,
  price: Number,
  oldPrice: (value) => Number(value) || null,
  Stock: Number,
  featured: (value) => String(value) === "true",
  highlights: lines,
  sizes: listed,
  tags: (text) => listed(text.toLowerCase()),
  specs: (text) => lines(text).map((line) => ({ label: line.split(":")[0].trim(), value: line.split(":").slice(1).join(":").trim() })),
  colors: (text) =>
    lines(text).map((line) => {
      const [name, hex, picture] = line.split(",").map((part) => part.trim());
      return { name, hex, picture: Number(picture) - 1 || 0 };
    }),
  images: (sent) => [].concat(sent).map((url) => ({ url })),
};
const fieldsOf = (body) => Object.fromEntries(Object.keys(READ).filter((key) => body[key] !== undefined).map((key) => [key, READ[key](body[key])]));

const checked = (product) => {
  if (product.oldPrice && product.oldPrice <= product.price) throw refuse("The price before the offer has to be higher than the price now");
  return { ...product, accent: product.accent || edgeOf(product.category) };
};
const makeProduct = (shop, { body }) => {
  const blank = { colors: [], sizes: [], tags: [], specs: [], highlights: [], ratings: 0, numOfReviews: 0 };
  const product = { ...checked({ ...blank, ...fieldsOf(body) }), _id: shop.newId(), createdAt: now() };
  shop.products.unshift(product);
  return { product };
};
const changeProduct = (shop, { params, body }) => {
  const product = find(shop.products, params.id, "Product not found");
  return { product: Object.assign(product, checked({ ...product, ...fieldsOf(body) })) };
};
const deleteProduct = (shop, { params }) => {
  remove(shop.products, find(shop.products, params.id, "Product not found"));
  shop.collections.forEach((collection) => (collection.products = collection.products.filter((id) => id !== params.id)));
  shop.reviews = shop.reviews.filter(({ product }) => product !== params.id);
};
const addStock = (shop, { params, body }) => {
  const product = find(shop.products, params.id, "Product not found");
  const add = Number(body.add);
  if (!Number.isInteger(add) || add < 1 || product.Stock + add > MOST) throw refuse(`There can't be more than ${MOST} of one product`);
  product.Stock += add;
  return { Stock: product.Stock };
};
const setOffer = ({ products }, { body: { percent, products: ids } }) => ({
  products: products
    .filter(({ _id }) => ids.includes(_id))
    .map((product) => {
      const full = product.oldPrice || product.price;
      product.price = percent ? Math.min(full, Math.max(1, Math.round((full * (100 - percent)) / 100))) : full;
      product.oldPrice = product.price < full ? full : null;
      return { _id: product._id, price: product.price, oldPrice: product.oldPrice };
    }),
});

// ---- Collections ----

const addressFor = ({ collections }, name) => {
  const start = name.toLowerCase().normalize("NFKD").replace(new RegExp("\\p{M}", "gu"), "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "collection";
  const taken = new Set(collections.map(({ slug }) => slug));
  let address = start;
  for (let n = 2; taken.has(address); n++) address = `${start}-${n}`;
  return address;
};
const makeCollection = (shop, { body }) => {
  const position = Math.max(0, ...shop.collections.map((one) => one.position)) + 10;
  const collection = { line: "", story: "", hidden: false, ...body, _id: shop.newId(), slug: addressFor(shop, body.name), position, createdAt: now() };
  shop.collections.push(collection);
  return { collection };
};
const changeCollection = (shop, { params, body }) => ({ collection: Object.assign(find(shop.collections, params.id, "Collection not found"), body) });
const orderCollections = ({ collections }, { body }) =>
  body.collections.forEach((id, i) => (find(collections, id, "Collection not found").position = (i + 1) * 10));

// ---- People and reviews ----

const person = ({ people }, id) => find(people, id, "This account doesn't exist any more");
const setRole = (shop, { params, body }) => {
  const user = person(shop, params.id);
  if (user === shop.me) throw refuse("You can't take away your own admin rights. Another admin can.");
  user.role = body.role;
  return { user };
};
const deletePerson = (shop, { params }) => {
  const user = person(shop, params.id);
  if (user === shop.me) throw refuse("You can't delete the account you're signed in with");
  remove(shop.people, user);
};

const allReviews = ({ reviews, products }) => ({
  reviews: [...reviews].sort(newest).map((one) => {
    const { _id, name, accent, category, images } = products.find((product) => product._id === one.product);
    return { ...one, product: { _id, name, accent, category, images: images.slice(0, 1) } };
  }),
});
const answerReview = ({ reviews }, { params, body }) => {
  const one = find(reviews, params.id, "Review not found");
  one.answer = body.answer.trim() || undefined;
  one.answeredAt = one.answer && now();
  return { answer: one.answer, answeredAt: one.answeredAt };
};
const deleteReview = (shop, { query }) => {
  remove(shop.reviews, find(shop.reviews, query.id, "Review not found"));
  rate(find(shop.products, query.productId, "Product not found"), shop.reviews);
};

// ---- Who does what. A more exact address stands before one with a blank. ----

const DESK = [
  ["get /products", listProducts],
  ["get /product/:id", oneProduct],
  ["get /kinds", listKinds],
  ["get /finds", finds],
  ["get /collections", listCollections],
  ["get /collections/:slug", oneCollection],
  ["get /reviews", (shop, { query }) => ({ reviews: reviewsOf(shop, query.id) })],

  ["get /me", ({ me }) => ({ user: me })],
  ["put /me/update", ({ me }, { body }) => ({ user: Object.assign(me, { name: body.name, email: body.email }, body.avatar && { avatar: { url: body.avatar } }) })],
  ["get /me/saved", savedOf],
  ["put /me/saved/:id", keep(true)],
  ["delete /me/saved/:id", keep(false)],
  ["put /review", review],
  ["get /orders/me", ({ orders, me }) => ({ orders: orders.filter(({ user }) => user === me._id) })],
  ["get /order/:id", (shop, { params }) => ({ order: withBuyer(shop, find(shop.orders, params.id, "Order not found with this Id")) })],
  ["get /stripeapikey", () => ({ stripeApiKey: "" })],
  ["post /payment/process", startPaying],
  ["post /order/new", placeOrder],

  ["get /admin/numbers", numbers],
  ["get /admin/orders", allOrders],
  ["put /admin/order/:id", moveOn],
  ["delete /admin/order/:id", deleteOrder],
  ["get /admin/products", ({ products }) => ({ products: [...products].sort(newest) })],
  ["put /admin/products/offer", setOffer],
  ["post /admin/products/samples", () => ({ added: 0, collections: 0 })],
  ["post /admin/product/new", makeProduct],
  ["put /admin/product/:id/stock", addStock],
  ["put /admin/product/:id", changeProduct],
  ["delete /admin/product/:id", deleteProduct],
  ["get /admin/collections", ({ collections }) => ({ collections: inOrder(collections) })],
  ["post /admin/collections", makeCollection],
  ["put /admin/collections/order", orderCollections],
  ["put /admin/collections/:id", changeCollection],
  ["delete /admin/collections/:id", ({ collections }, { params }) => void remove(collections, find(collections, params.id, "Collection not found"))],
  ["get /admin/users", ({ people }) => ({ users: people })],
  ["put /admin/user/:id", setRole],
  ["delete /admin/user/:id", deletePerson],
  ["get /admin/reviews", allReviews],
  ["put /admin/reviews/:product/:id", answerReview],
  ["delete /reviews", deleteReview],
].map(([address, does]) => {
  const [method, path] = address.split(" ");
  return { method, parts: path.split("/"), does };
});

const atDesk = (method, path) => {
  const parts = path.split("/");
  for (const one of DESK) {
    if (one.method !== method || one.parts.length !== parts.length) continue;
    if (!one.parts.every((part, i) => part[0] === ":" || part === parts[i])) continue;
    const params = Object.fromEntries(one.parts.flatMap((part, i) => (part[0] === ":" ? [[part.slice(1), decodeURIComponent(parts[i])]] : [])));
    return { does: one.does, params };
  }
  throw refuse("That isn't part of looking around. Leave the back office first.", 403);
};

const readBody = (data) => {
  if (typeof data === "string") return JSON.parse(data || "{}");
  if (!(data instanceof FormData)) return data || {};
  return Object.fromEntries([...new Set(data.keys())].map((key) => [key, key === "images" ? data.getAll(key) : data.get(key)]));
};

// The answer travels as text, like from a server, so a page can't change what's in the shop by accident
const post = (answer) => JSON.parse(JSON.stringify(answer));

const desk = async (request) => {
  const { pathname, searchParams } = new URL(request.url, window.location.origin);
  const query = { ...Object.fromEntries(searchParams), ...request.params };
  if (!lookingSince()) throw refuse("They've left");
  const shop = theShop();
  if (shop.nextOrder < Date.now()) {
    const order = shop.orderNow();
    shop.orders.unshift(order);
    takeStock(shop, order);
    shop.nextOrder = Date.now() + 4 * 60 * 1000;
  }
  if (request.method !== "get") await new Promise((done) => setTimeout(done, 250)); // as if it went to the shop and back
  if (request.signal?.aborted) throw refuse("Nobody waits for this any more");

  const response = { status: 200, statusText: "", headers: {}, config: request };
  try {
    const { does, params } = atDesk(request.method, pathname.replace(/^\/api\/v1/, ""));
    response.data = post({ success: true, ...does(shop, { params, query, body: readBody(request.data) }) });
    return response;
  } catch (err) {
    if (!err.status) throw err;
    Object.assign(response, { status: err.status, data: { success: false, message: err.message } });
    throw Object.assign(err, { response });
  }
};

export default desk;
