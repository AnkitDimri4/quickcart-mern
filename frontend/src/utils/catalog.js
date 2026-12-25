// The shop's categories: the value saved with a product, and the name visitors see.
// The server has the same list in backend/utils/catalog.js.
export const CATEGORIES = [
  { value: "Laptop", label: "Laptops" },
  { value: "SmartPhones", label: "Phones" },
  { value: "Camera", label: "Cameras" },
  { value: "Footwear", label: "Shoes" },
  { value: "Tops", label: "Tops" },
  { value: "Bottom", label: "Trousers" },
  { value: "Attire", label: "Jackets" },
  { value: "Audio", label: "Sound" },
  { value: "Watches", label: "Watches" },
  { value: "Bags", label: "Bags" },
  { value: "Gaming", label: "Gaming" },
  { value: "Home", label: "Home" },
  { value: "Accessories", label: "Accessories" },
];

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

const format = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 });
export const rupees = (amount) => `₹${format.format(amount || 0)}`;
