// One Stripe client, for taking a payment and for checking it
module.exports = require("stripe")(process.env.STRIPE_SECRET_KEY);
