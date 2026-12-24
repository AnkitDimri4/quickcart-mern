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
  { value: "Audio", label: "Audio" },
  { value: "Watches", label: "Watches" },
  { value: "Bags", label: "Bags" },
];

export const categoryLabel = (value) =>
  CATEGORIES.find((category) => category.value === value)?.label || value;

// One line in the cart: the same product in another size is a line of its own
export const sameLine = (a, b) => a.product === b.product && (a.size || "") === (b.size || "");

const format = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 });
export const rupees = (amount) => `₹${format.format(amount || 0)}`;
