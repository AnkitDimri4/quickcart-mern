// Turns the shop's address, such as ?keyword=tee&price[gte]=100&sort=price, into a database
// query. Only the filters below are read, so a request can't slip in one of its own.
const { CATEGORIES } = require("./catalog");

const SORTS = {
  featured: { featured: -1, createdAt: -1 },
  newest: { createdAt: -1 },
  "price-low": { price: 1 },
  "price-high": { price: -1 },
  rating: { ratings: -1, numOfReviews: -1 },
};

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// { gte: "100", lte: "900" } becomes { $gte: 100, $lte: 900 }; anything else is left out
const range = (value) => {
  const out = {};
  for (const key of ["gte", "lte"]) {
    const number = Number(value && value[key]);
    if (value && value[key] !== undefined && value[key] !== "" && Number.isFinite(number)) out[`$${key}`] = number;
  }
  return Object.keys(out).length ? out : null;
};

class ApiFeatures {
  constructor(query, queryStr) {
    this.query = query;
    this.queryStr = queryStr;
  }

  // Every word has to be somewhere, in any order: "backpack night" finds the Night Shift Backpack
  search() {
    const words = String(this.queryStr.keyword || "").trim().slice(0, 80).split(/\s+/).filter(Boolean);
    if (words.length) {
      const matches = words.map((word) => ({ $regex: escapeRegex(word), $options: "i" }));
      this.query = this.query.find({
        $and: matches.map((match) => ({ $or: [{ name: match }, { brand: match }, { category: match }, { tags: match }] })),
      });
    }
    return this;
  }

  filter() {
    const { category, price, ratings, offers, colours } = this.queryStr;
    const filter = {};
    if (CATEGORIES.includes(category)) filter.category = category;
    if (range(price)) filter.price = range(price);
    if (range(ratings)) filter.ratings = range(ratings);
    if (colours === "1") filter["colors.1"] = { $exists: true };
    if (offers === "1") filter.oldPrice = { $gt: 0 };
    this.query = this.query.find(filter);
    return this;
  }

  sort() {
    // _id last, so products that tie keep their place from page to page
    const chosen = Object.hasOwn(SORTS, this.queryStr.sort) ? SORTS[this.queryStr.sort] : SORTS.featured;
    this.query = this.query.sort({ ...chosen, _id: 1 });
    return this;
  }

  pagination(resultPerPage) {
    const currentPage = Math.max(1, Math.floor(Number(this.queryStr.page)) || 1);
    this.query = this.query.skip(resultPerPage * (currentPage - 1)).limit(resultPerPage);
    return this;
  }
}

module.exports = ApiFeatures;
