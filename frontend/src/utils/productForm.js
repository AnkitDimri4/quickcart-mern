// The product form's answers the way the page needs them: every line of a list and every picture has an id of its own, and
// a colour points at its picture itself, so moving the pictures around doesn't mix up the colours.
let last = 0;
export const withId = (row) => ({ id: ++last, ...row });

export const LISTS = {
  highlights: { most: 8, make: () => withId({ text: "" }), filled: ({ text }) => Boolean(text.trim()) },
  specs: { most: 20, make: () => withId({ label: "", value: "" }), filled: ({ label, value }) => Boolean(label.trim() || value.trim()) },
  colors: { most: 12, make: () => withId({ name: "", hex: "#7b8488", picture: null }), filled: ({ name }) => Boolean(name.trim()) },
};

// There's always an empty line at the end, to type the next one in
export const ready = (rows, { most, make, filled }) =>
  rows.length < most && (!rows.length || filled(rows[rows.length - 1])) ? [...rows, make()] : rows;

export const toForm = (product = {}) => {
  const pictures = (product.images || []).map(({ url }) => withId({ src: url }));
  const { highlights = [], specs = [], colors = [] } = product;
  return {
    name: product.name || "",
    brand: product.brand || "",
    category: product.category || "",
    price: String(product.price ?? ""),
    oldPrice: String(product.oldPrice ?? ""),
    Stock: String(product.Stock ?? ""),
    description: product.description || "",
    accent: product.accent || "",
    featured: Boolean(product.featured),
    sizes: product.sizes || [],
    tags: product.tags || [],
    pictures,
    highlights: ready(highlights.map((text) => withId({ text })), LISTS.highlights),
    specs: ready(specs.map(({ label, value }) => withId({ label, value })), LISTS.specs),
    colors: ready(colors.map(({ name, hex, picture }) => withId({ name, hex, picture: pictures[picture]?.id })), LISTS.colors),
  };
};

const lines = (form, list) => form[list].filter(LISTS[list].filled);
// The place of a colour's picture. One whose picture is gone shows the first.
const placeOf = (form, { picture }) => Math.max(0, form.pictures.findIndex(({ id }) => id === picture));

// What's sent to the server, which reads one thing per line
export const toBody = (form) => {
  const body = new FormData();
  ["name", "brand", "category", "price", "oldPrice", "Stock", "description", "featured"].forEach((key) =>
    body.set(key, String(form[key]).trim())
  );
  body.set("highlights", lines(form, "highlights").map(({ text }) => text.trim()).join("\n"));
  body.set("specs", lines(form, "specs").map(({ label, value }) => `${label.replace(/:/g, " ").trim()}: ${value.trim()}`).join("\n"));
  body.set(
    "colors",
    lines(form, "colors").map((colour) => [colour.name.replace(/[,\s]+/g, " ").trim(), colour.hex, placeOf(form, colour) + 1].join(", ")).join("\n")
  );
  body.set("sizes", form.sizes.join(","));
  body.set("tags", form.tags.join(","));
  if (form.accent) body.set("accent", form.accent); // without one it gets the colour of its kind
  form.pictures.forEach(({ src }) => body.append("images", src));
  return body;
};

// The product as the shop would show it now
export const toProduct = (form) => ({
  ...form,
  price: Number(form.price),
  oldPrice: Number(form.oldPrice),
  Stock: Number(form.Stock),
  images: form.pictures.map(({ src }) => ({ url: src })),
  colors: lines(form, "colors").map((colour) => ({ ...colour, picture: placeOf(form, colour) })),
});

const NEEDED = { pictures: "a picture", name: "a name", category: "its kind", price: "a price", Stock: "how many there are", description: "a description" };
export const missing = (form) => Object.keys(NEEDED).filter((key) => !String(form[key]).trim()).map((key) => NEEDED[key]);

// Each different one once, the most used first
export const often = (list) => {
  const times = new Map();
  list.forEach((one) => times.set(one, (times.get(one) || 0) + 1));
  return [...times.keys()].sort((a, b) => times.get(b) - times.get(a));
};
