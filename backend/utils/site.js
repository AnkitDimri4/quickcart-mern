// Where the website runs: the live shop first, then the address for working on it
const SITES = ["https://quickcart-mern.vercel.app", "http://localhost:3000"];

// For links in emails: the page the request came from, when it's one of ours. Never the request's own host. That is the
// server, which has no pages, and anybody can make it up.
const siteOf = (req) => SITES.find((site) => site === req.get("origin")) || SITES[0];

// What looks the same to everyone may be kept near the visitors for a minute. After that it's shown a little old while
// the new one is on its way, so the shop opens at once, even when this server was asleep. `fresh` in the address skips it.
const forEveryone = (req, res, next) => {
  if (!req.query.fresh) {
    res.set({ "Cache-Control": "no-cache", "CDN-Cache-Control": "public, max-age=60, stale-while-revalidate=604800" });
  }
  next();
};

module.exports = { SITES, siteOf, forEveryone };
