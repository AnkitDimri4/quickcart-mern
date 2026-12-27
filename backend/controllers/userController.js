const ErrorHander = require("../utils/errorhander");
const catchAsyncErrors = require("../middleware/catchAsyncErrors");
const User = require("../models/userModel");
const Product = require("../models/productModel");
const sendToken = require("../utils/jwtToken");
const sendEmail = require("../utils/sendEmail");
const crypto = require("crypto");
const cloudinary = require("cloudinary");
const { siteOf } = require("../utils/site");

const NO_PICTURE = "default_avatar"; // the page shows its own placeholder for these

// Only a picture chosen on the page is uploaded: never an address or a path sent in its place
const isPicture = (avatar) => typeof avatar === "string" && /^data:image\/(png|jpe?g|webp|gif|avif);base64,/.test(avatar);

const savePicture = async (avatar) => {
  try {
    const { public_id, secure_url } = await cloudinary.v2.uploader.upload(avatar, {
      folder: "avatars",
      width: 150,
      crop: "scale",
    });
    return { public_id, url: secure_url };
  } catch (error) {
    console.error(error);
    throw new ErrorHander("The picture couldn't be uploaded. Please try again.", 502);
  }
};

const removePicture = async (user) => {
  if (user.avatar.public_id !== NO_PICTURE) await cloudinary.v2.uploader.destroy(user.avatar.public_id);
};

// Register a User
exports.registerUser = catchAsyncErrors(async (req, res, next) => {
  const { name, email, password, avatar } = req.body;

  // 1️ Check if user already exists
  const existingUser = await User.findOne({ email: String(email) });
  if (existingUser) {
    return next(new ErrorHander("Email is already registered", 400));
  }

  const avatarData = isPicture(avatar) ? await savePicture(avatar) : { public_id: NO_PICTURE, url: "" };

  // 4️ Create user
  const user = await User.create({
    name,
    email,
    password,
    avatar: avatarData,
  });

  // 5️ Send JWT token
  sendToken(user, 201, res);
});


// Login User
exports.loginUser = catchAsyncErrors(async (req, res, next) => {
  const { email, password } = req.body;

  // checking if user has given password and email both

  if (!email || !password) {
    return next(new ErrorHander("Please Enter Email & Password", 400));
  }

  const user = await User.findOne({ email: String(email) }).select("+password");

  if (!user) {
    return next(new ErrorHander("Invalid email or password", 401));
  }

  const isPasswordMatched = await user.comparePassword(password);

  if (!isPasswordMatched) {
    return next(new ErrorHander("Invalid email or password", 401));
  }

  sendToken(user, 200, res);
});

// Logout User
exports.logout = catchAsyncErrors(async (req, res, next) => {
  res.cookie("token", null, {
    expires: new Date(Date.now()),
    httpOnly: true,
  });

  res.status(200).json({
    success: true,
    message: "Logged Out",
  });
});

// Forgot Password
exports.forgotPassword = catchAsyncErrors(async (req, res, next) => {
  const user = await User.findOne({ email: String(req.body.email || "") });

  if (!user) {
    return next(new ErrorHander("User not found", 404));
  }

  // Get ResetPassword Token
  const resetToken = user.getResetPasswordToken();

  await user.save({ validateBeforeSave: false });

  const resetPasswordUrl = `${siteOf(req)}/password/reset/${resetToken}`;

  const message = `Open this link within 15 minutes to choose a new password for your QuickCart account:\n\n${resetPasswordUrl}\n\nIf you didn't ask for this, you don't have to do anything.`;

  try {
    await sendEmail({
      email: user.email,
      subject: "Choose a new QuickCart password",
      message,
    });

    res.status(200).json({
      success: true,
      message: `Email sent to ${user.email} successfully`,
    });
  } catch (error) {
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;

    await user.save({ validateBeforeSave: false });

    return next(new ErrorHander(error.message, 500));
  }
});

// Reset Password
exports.resetPassword = catchAsyncErrors(async (req, res, next) => {
  // creating token hash
  const resetPasswordToken = crypto
    .createHash("sha256")
    .update(req.params.token)
    .digest("hex");

  const user = await User.findOne({
    resetPasswordToken,
    resetPasswordExpire: { $gt: Date.now() },
  }).select("+resetPasswordToken +resetPasswordExpire"); // read them, so they can be cleared below

  if (!user) {
    return next(
      new ErrorHander(
        "Reset Password Token is invalid or has been expired",
        400
      )
    );
  }

  if (req.body.password !== req.body.confirmPassword) {
    return next(new ErrorHander("The two passwords don't match", 400));
  }

  user.password = req.body.password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;

  await user.save();

  sendToken(user, 200, res);
});

// Get User Detail
exports.getUserDetails = catchAsyncErrors(async (req, res, next) => {
  const user = await User.findById(req.user.id);

  res.status(200).json({
    success: true,
    user,
  });
});

// update User password
exports.updatePassword = catchAsyncErrors(async (req, res, next) => {
  const user = await User.findById(req.user.id).select("+password");

  const isPasswordMatched = await user.comparePassword(req.body.oldPassword);

  if (!isPasswordMatched) {
    return next(new ErrorHander("Old password is incorrect", 400));
  }

  if (req.body.newPassword !== req.body.confirmPassword) {
    return next(new ErrorHander("password does not match", 400));
  }

  user.password = req.body.newPassword;

  await user.save();

  sendToken(user, 200, res);
});

// update User Profile
exports.updateProfile = catchAsyncErrors(async (req, res, next) => {
  const newUserData = {
    name: req.body.name,
    email: req.body.email,
  };

  if (isPicture(req.body.avatar)) {
    // The new picture is saved before the old one goes, so a failed upload loses nothing
    newUserData.avatar = await savePicture(req.body.avatar);
    await removePicture(req.user);
  }

  const user = await User.findByIdAndUpdate(req.user.id, newUserData, {
    returnDocument: "after",
    runValidators: true,
  });

  res.status(200).json({
    success: true,
  });
});

// Get all users(admin)
exports.getAllUser = catchAsyncErrors(async (req, res, next) => {
  const users = await User.find();

  res.status(200).json({
    success: true,
    users,
  });
});

// Get single user (admin)
exports.getSingleUser = catchAsyncErrors(async (req, res, next) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    return next(
      new ErrorHander(`User does not exist with Id: ${req.params.id}`)
    );
  }

  res.status(200).json({
    success: true,
    user,
  });
});

// update User Role -- Admin
exports.updateUserRole = catchAsyncErrors(async (req, res, next) => {
  const newUserData = {
    name: req.body.name,
    email: req.body.email,
    role: req.body.role,
  };

  await User.findByIdAndUpdate(req.params.id, newUserData, {
    returnDocument: "after",
    runValidators: true,
  });

  res.status(200).json({
    success: true,
  });
});

// Delete User --Admin
exports.deleteUser = catchAsyncErrors(async (req, res, next) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    return next(
      new ErrorHander(`User does not exist with Id: ${req.params.id}`, 400)
    );
  }

  await removePicture(user);

  await user.deleteOne();

  res.status(200).json({
    success: true,
    message: "User Deleted Successfully",
  });
});

// Products a customer keeps for later. Every answer holds the whole list, newest first.
const sendSaved = async (res, id) => {
  const { saved } = await User.findById(id).select("+saved");
  const found = await Product.find({ _id: { $in: saved } }).select("-reviews");
  const byId = new Map(found.map((product) => [String(product._id), product]));
  res.status(200).json({
    success: true,
    products: saved.map((product) => byId.get(String(product))).filter(Boolean),
  });
};

exports.getSaved = catchAsyncErrors(async (req, res, next) => {
  await sendSaved(res, req.user._id);
});

const changeSaved = (add) =>
  catchAsyncErrors(async (req, res, next) => {
    const product = await Product.findById(req.params.id).select("_id");
    if (add && !product) return next(new ErrorHander("Product not found", 404));

    const user = await User.findById(req.user._id).select("+saved");
    const others = user.saved.filter((id) => String(id) !== req.params.id);
    user.saved = add ? [product._id, ...others] : others;
    await user.save();
    return sendSaved(res, req.user._id);
  });

exports.saveProduct = changeSaved(true);
exports.unsaveProduct = changeSaved(false);
