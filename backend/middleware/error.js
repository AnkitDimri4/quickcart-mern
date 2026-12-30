const ErrorHandler = require("../utils/errorhander");

module.exports = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.message = err.message || "Internal Server Error";

  // Wrong Mongodb Id error
  if (err.name === "CastError") {
    const message = `Resource not found. Invalid: ${err.path}`;
    err = new ErrorHandler(message, 400);
  }

  // Something is missing or wrong in what was sent: say the first thing, as it's written in the model
  if (err.name === "ValidationError") {
    err = new ErrorHandler(Object.values(err.errors)[0].message, 400);
  }

  // Two of something there can only be one of
  if (err.code === 11000) {
    const [field] = Object.keys(err.keyValue || {});
    const message = { email: "There's already an account with this email", slug: "There's already a collection at this address" }[field];
    err = new ErrorHandler(message || "That already exists", 400);
  }

  // Stripe's own words can name the shop's keys, and its codes mean something else here. They're for the server's log.
  if (err.type?.startsWith("Stripe")) {
    console.error(`Stripe: ${err.message}`);
    err = new ErrorHandler("We can't reach the payment service right now. Please try again in a few minutes.", 502);
  }

  // Wrong JWT error
  if (err.name === "JsonWebTokenError") {
    const message = `Json Web Token is invalid, Try again `;
    err = new ErrorHandler(message, 400);
  }

  // JWT EXPIRE error
  if (err.name === "TokenExpiredError") {
    const message = `Json Web Token is Expired, Try again `;
    err = new ErrorHandler(message, 400);
  }

  res.set({ "Cache-Control": "no-store" }).removeHeader("CDN-Cache-Control");
  res.status(err.statusCode).json({
    success: false,
    message: err.message,
  });
};