const ErrorHander = require("../utils/errorhander");
const catchAsyncErrors = require("./catchAsyncErrors");
const jwt = require("jsonwebtoken");
const User = require("../models/userModel");

// What a sign-in cookie says: whose it is and since when. Nothing when it's missing, old or not ours.
const readToken = (token) => {
  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return {};
  }
};

exports.isAuthenticatedUser = catchAsyncErrors(async (req, res, next) => {
  const { id, iat } = readToken(req.cookies.token);
  // No account means it was deleted while its owner was still signed in
  const user = id && (await User.findById(id).select("+passwordChangedAt"));
  // A new password signs everyone out who came in with the old one. The cookie counts in seconds.
  const isOld = user?.passwordChangedAt && iat < Math.floor(user.passwordChangedAt / 1000);

  if (!user || isOld) {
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