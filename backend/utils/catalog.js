// Fixed lists shared by the schemas and the code that checks requests.
// The shop's pages have the same categories in frontend/src/utils/catalog.js.
exports.CATEGORIES = ["Laptop", "Footwear", "Bottom", "Tops", "Attire", "Camera", "SmartPhones", "Audio", "Watches", "Bags"];
// The light behind a product that has no colour of its own
exports.ACCENTS = {
  Laptop: "#5b6cff",
  Footwear: "#ff5a1f",
  Bottom: "#3a72e0",
  Tops: "#17a398",
  Attire: "#d92b3a",
  Camera: "#e08a1e",
  SmartPhones: "#e0457b",
  Audio: "#7a4bff",
  Watches: "#1f8fd6",
  Bags: "#3f8f69",
};
exports.ORDER_STATUSES = ["Processing", "Shipped", "Delivered"];
exports.ROLES = ["user", "admin"];
