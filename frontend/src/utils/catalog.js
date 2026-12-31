// The shop's categories: the value saved with a product, the name visitors see, and the colour of its photos.
// The server has the same list in backend/utils/catalog.js.
export const CATEGORIES = [
  { value: "Laptop", label: "Laptops", edge: "#ef5b3c" },
  { value: "SmartPhones", label: "Phones", edge: "#12a184" },
  { value: "Camera", label: "Cameras", edge: "#f0652f" },
  { value: "Footwear", label: "Shoes", edge: "#f5b90a" },
  { value: "Tops", label: "Tops", edge: "#b39a5e" },
  { value: "Bottom", label: "Trousers", edge: "#4a8fd6" },
  { value: "Attire", label: "Jackets", edge: "#e58a5c" },
  { value: "Audio", label: "Sound", edge: "#8f7cf0" },
  { value: "Watches", label: "Watches", edge: "#1f8f78" },
  { value: "Bags", label: "Bags", edge: "#c3d91a" },
  { value: "Gaming", label: "Gaming", edge: "#c43a4b" },
  { value: "Home", label: "Home", edge: "#5fa08a" },
  { value: "Accessories", label: "Accessories", edge: "#ff5c9c" },
];

export const edgeOf = (value) => CATEGORIES.find((category) => category.value === value)?.edge;

export const categoryLabel = (value) =>
  CATEGORIES.find((category) => category.value === value)?.label || value;

// One line in the cart: the same product in another colour or size is a line of its own
export const lineKey = ({ product, color = "", size = "" }) => [product, color, size].join("|");
export const sameLine = (a, b) => lineKey(a) === lineKey(b);
// Such as "Beach, size UK 9"
export const choiceText = ({ color, size }) =>
  [color, size && (color ? `size ${size}` : `Size ${size}`)].filter(Boolean).join(", ");

// How much an offer takes off, in whole percent. 0 when there's no offer.
export const offerPercent = ({ price, oldPrice }) =>
  oldPrice > price ? Math.round((1 - price / oldPrice) * 100) : 0;

// The little copy of a photo, 200 x 250, for tabs and lists. The shop's own first photos have one
// in /shop/small, and Cloudinary makes one of an uploaded photo when it's asked.
export const smallPhoto = (url = "") =>
  url.startsWith("/shop/")
    ? url.replace("/shop/", "/shop/small/")
    : url.replace("/image/upload/", "/image/upload/c_fill,w_200,h_250/");

// Countries are kept as two letters, the way Stripe wants them
const countries = new Intl.DisplayNames(["en"], { type: "region" });
export const addressLine = ({ address, city, state, pinCode, country } = {}) =>
  [address, city, state, pinCode, /^[A-Z]{2}$/.test(country) ? countries.of(country) : country].filter(Boolean).join(", ");

const format = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 });
export const rupees = (amount) => `₹${format.format(amount || 0)}`;

// Is white hard to read on this colour?
export const isPale = (hex = "") => {
  const [red, green, blue] = [1, 3, 5].map((at) => (parseInt(hex.slice(at, at + 2), 16) / 255) ** 2.2);
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue > 0.36;
};

// All the words a product is found by in the back office
export const wordsOf = ({ name, brand, category, tags }) =>
  [name, brand, categoryLabel(category), category, ...(tags || [])].join(" ").toLowerCase();
