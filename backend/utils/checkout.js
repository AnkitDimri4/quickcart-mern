const Product = require("../models/productModel");
const ErrorHander = require("./errorhander");

const FREE_OVER = 1000;
const MAX_LINES = 50;

// What an order costs: 18% GST, and free shipping over 1,000 rupees. The website shows the same sums
// (frontend/src/utils/totals.js), but these are the ones that are charged and saved.
const totals = (items) => {
  const itemsPrice = items.reduce((sum, { price, quantity }) => sum + price * quantity, 0);
  const shippingPrice = itemsPrice > FREE_OVER ? 0 : 200;
  const taxPrice = Math.round(itemsPrice * 18) / 100;
  return { itemsPrice, taxPrice, shippingPrice, totalPrice: itemsPrice + taxPrice + shippingPrice };
};

// The page says which products, how many, and which size and colour. The name, price and picture come from the shop.
const readBasket = async (lines) => {
  if (!Array.isArray(lines) || !lines.length) {
    throw new ErrorHander("Your basket didn't come through. Reload the page and try again.", 400);
  }
  if (lines.length > MAX_LINES) {
    throw new ErrorHander(`One order can hold up to ${MAX_LINES} different things`, 400);
  }

  const found = await Product.find({ _id: { $in: lines.map((line) => String(line?.product)) } });
  const products = new Map(found.map((product) => [product.id, product]));
  const wanted = {};

  return lines.map(({ product: id, quantity, size, color }) => {
    const product = products.get(String(id));
    if (!product) {
      throw new ErrorHander("Something in your basket isn't sold any more", 409);
    }

    const { name, price, Stock, sizes, colors, images } = product;
    if (!Number.isInteger(quantity) || quantity < 1) {
      throw new ErrorHander(`Choose how many you'd like of ${name}`, 400);
    }
    // The same product can be in the basket twice, in two sizes
    wanted[id] = (wanted[id] || 0) + quantity;
    if (wanted[id] > Stock) {
      throw new ErrorHander(Stock ? `Only ${Stock} left of ${name}. Choose fewer to go on.` : `${name} is sold out. Take it out to go on.`, 409);
    }

    const chosen = colors.find((c) => c.name === color);
    const sizeFits = sizes.length ? sizes.includes(size) : !size;
    const colorFits = colors.length ? chosen : !color;
    if (!sizeFits || !colorFits) {
      throw new ErrorHander(`The sizes or colours of ${name} have changed. Take it out and add it again.`, 409);
    }

    return {
      product: product.id,
      name,
      price,
      quantity,
      image: (images[chosen?.picture] || images[0]).url,
      ...(size && { size }),
      ...(chosen && { color }),
    };
  });
};

// Stripe keeps notes with a payment: up to 50, of 500 characters each. The basket goes there, so the order can be
// saved exactly as it was paid for. Spaces and accents are written as codes, so cutting the text can't damage them.
const NOTE = 500;
const MAX_NOTES = 48;

const toNotes = (items) => {
  const text = JSON.stringify(items).replace(/[^!-~]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, "0")}`);
  const notes = text.match(new RegExp(`.{1,${NOTE}}`, "g"));
  if (notes.length > MAX_NOTES) {
    throw new ErrorHander("That's too much for one order. Split it into two.", 400);
  }
  return Object.fromEntries(notes.map((note, i) => [`basket${i}`, note]));
};

const fromNotes = (notes) => {
  let text = "";
  for (let i = 0; notes[`basket${i}`]; i++) text += notes[`basket${i}`];
  return JSON.parse(text);
};

module.exports = { totals, readBasket, toNotes, fromNotes };
