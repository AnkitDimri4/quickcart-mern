// Where the website runs: the live shop first, then the address for working on it
const SITES = ["https://quickcart-mern.vercel.app", "http://localhost:3000"];

// For links in emails: the page the request came from, when it's one of ours. Never the request's own host. That is the
// server, which has no pages, and anybody can make it up.
const siteOf = (req) => SITES.find((site) => site === req.get("origin")) || SITES[0];

module.exports = { SITES, siteOf };
