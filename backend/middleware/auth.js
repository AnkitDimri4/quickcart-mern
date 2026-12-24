const ErrorHander = require("../utils/errorhander");
const catchAsyncErrors = require("./catchAsyncErrors");
const jwt = require("jsonwebtoken");
const User = require("../models/userModel");

// The account id in a sign-in cookie, or nothing when the cookie is missing, old or not ours
const signedInId = (token) => {
  try {
    return jwt.verify(token, process.env.JWT_SECRET).id;
  } catch {
    return null;
  }
};

exports.isAuthenticatedUser = catchAsyncErrors(async (req, res, next) => {
  const id = signedInId(req.cookies.token);
  // No account means it was deleted while its owner was still signed in
  const user = id && (await User.findById(id));

  if (!user) {
    return res.status(401).json({
      success: false,
      message: "Please Login to access this resource",
    });
  }

  req.user = user;
  next();
});


exports.authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(
        new ErrorHander(
          `Role: ${req.user.role} is not allowed to access this resouce `,
          403
        )
      );
    }

    next();
  };
};