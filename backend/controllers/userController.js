const ErrorHander = require("../utils/errorhander");
const catchAsyncErrors = require("../middleware/catchAsyncErrors");
const User = require("../models/userModel");
const Product = require("../models/productModel");
const { sendToken, clearToken } = require("../utils/jwtToken");
const sendEmail = require("../utils/sendEmail");
const crypto = require("crypto");
const { ROLES } = require("../utils/catalog");
const { siteOf } = require("../utils/site");
const { NO_PICTURE, isPicture, savePicture, removePictures } = require("../utils/pictures");
const { tooMany, countTry, forgetTries } = require("../utils/tries");

const AVATAR = { folder: "avatars", width: 150, crop: "scale" };
// New accounts in a quarter of an hour: from one address, which a whole office can share, and from everywhere together
const NEW_HERE = 20;
const NEW_IN_ALL = 200;
const TAKEN = "There's already an account with this email";
const emailOf = (text) => String(text || "").trim().toLowerCase();

// Register a User
exports.registerUser = catchAsyncErrors(async (req, res, next) => {
  const { name, email, password, avatar } = req.body;

  // Everything is checked before the picture is uploaded, so a mistake in the form leaves no picture behind
  const user = new User({ name, email, password, avatar: { public_id: NO_PICTURE, url: "" } });
  await user.validate();

  // So nobody can fill the shop with made-up accounts and their pictures
  const here = `new ${req.ip}`;
  if (tooMany(here, NEW_HERE) || tooMany("new", NEW_IN_ALL)) {
    return next(new ErrorHander("Too many new accounts right now. Try again in 15 minutes.", 429));
  }
  countTry(here);
  countTry("new");

  if (await User.findOne({ email: user.email })) return next(new ErrorHander(TAKEN, 400));

  if (isPicture(avatar)) user.avatar = await savePicture(avatar, AVATAR);
  await user.save();

  sendToken(user, 201, res);
});

// Login User
exports.loginUser = catchAsyncErrors(async (req, res, next) => {
  const email = emailOf(req.body.email);
  const password = String(req.body.password || "");
  if (!email || !password) {
    return next(new ErrorHander("Please Enter Email & Password", 400));
  }

  // Ten wrong passwords from one place, or fifty from everywhere, and this account is closed for a quarter of an hour
  const here = `${email} ${req.ip}`;
  if (tooMany(here, 10) || tooMany(email, 50)) {
    return next(new ErrorHander("Too many tries. Wait 15 minutes, or choose a new password.", 429));
  }

  const user = await User.findOne({ email }).select("+password");
  if (!user || !(await user.comparePassword(password))) {
    countTry(here);
    countTry(email);
    return next(new ErrorHander("Invalid email or password", 401));
  }

  forgetTries(here);
  sendToken(user, 200, res);
});

// Logout User
exports.logout = catchAsyncErrors(async (req, res, next) => {
  clearToken(res);
  res.status(200).json({
    success: true,
    message: "Logged Out",
  });
});

// Forgot Password. The answer is the same whether there's an account or not, so this form doesn't tell who shops here.
exports.forgotPassword = catchAsyncErrors(async (req, res, next) => {
  const email = emailOf(req.body.email);
  const mailbox = `mail ${email}`;
  if (tooMany(mailbox, 3)) {
    return next(new ErrorHander("We've sent a few links already. Look in your spam folder, or try again in 15 minutes.", 429));
  }
  countTry(mailbox);

  const user = await User.findOne({ email });
  if (user) {
    const resetToken = user.getResetPasswordToken();
    await user.save({ validateBeforeSave: false });

    const link = `${siteOf(req)}/password/reset/${resetToken}`;
    try {
      await sendEmail({
        email: user.email,
        subject: "Choose a new QuickCart password",
        message: `Open this link within 15 minutes to choose a new password for your QuickCart account:\n\n${link}\n\nIf you didn't ask for this, you don't have to do anything.`,
      });
    } catch (error) {
      console.error(`Email: ${error.message}`); // the reason is for the server's log
      user.resetPasswordToken = undefined;
      user.resetPasswordExpire = undefined;
      await user.save({ validateBeforeSave: false });
      return next(new ErrorHander("The email couldn't be sent. Please try again later.", 502));
    }
  }

  res.status(200).json({
    success: true,
    message: "If there's an account with this email, a link is on its way",
  });
});

// Reset Password
exports.resetPassword = catchAsyncErrors(async (req, res, next) => {
  // Only the token's hash is stored
  const resetPasswordToken = crypto.createHash("sha256").update(req.params.token).digest("hex");
  const user = await User.findOne({
    resetPasswordToken,
    resetPasswordExpire: { $gt: Date.now() },
  }).select("+resetPasswordToken +resetPasswordExpire"); // read them, so they can be cleared below

  if (!user) {
    return next(new ErrorHander("This link is too old or was used already. Ask for a new one.", 400));
  }
  if (req.body.password !== req.body.confirmPassword) {
    return next(new ErrorHander("The two passwords don't match", 400));
  }

  user.password = req.body.password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;
  await user.save();

  forgetTries(user.email);
  forgetTries(`${user.email} ${req.ip}`);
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
  const { oldPassword, newPassword, confirmPassword } = req.body;
  const user = await User.findById(req.user.id).select("+password");

  if (!(await user.comparePassword(String(oldPassword || "")))) {
    return next(new ErrorHander("Old password is incorrect", 400));
  }
  if (newPassword !== confirmPassword) {
    return next(new ErrorHander("The two passwords don't match", 400));
  }

  user.password = newPassword;
  await user.save();

  sendToken(user, 200, res);
});

// update User Profile
exports.updateProfile = catchAsyncErrors(async (req, res, next) => {
  const { name, email, avatar } = req.body;
  const { user } = req;
  user.set(Object.fromEntries(Object.entries({ name, email }).filter(([, value]) => value !== undefined)));
  await user.validate();

  const other = await User.findOne({ email: user.email });
  if (other && !other._id.equals(user._id)) return next(new ErrorHander(TAKEN, 400));

  // The old picture only goes once the new one is saved, so a failure loses nothing
  const old = { public_id: user.avatar.public_id };
  const changed = isPicture(avatar);
  if (changed) user.avatar = await savePicture(avatar, AVATAR);
  await user.save();
  if (changed) await removePictures([old]);

  res.status(200).json({
    success: true,
    user,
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

const findUser = async (id) => {
  const user = await User.findById(id);
  if (!user) throw new ErrorHander("This account doesn't exist any more", 404);
  return user;
};

// Get single user (admin)
exports.getSingleUser = catchAsyncErrors(async (req, res, next) => {
  res.status(200).json({
    success: true,
    user: await findUser(req.params.id),
  });
});

// Lets somebody work in the back office, or not any more. Their name and email are theirs to change. -- Admin
exports.updateUserRole = catchAsyncErrors(async (req, res, next) => {
  const { role } = req.body;
  if (!ROLES.includes(role)) return next(new ErrorHander("Choose what they may do", 400));

  const user = await findUser(req.params.id);
  // Otherwise the last admin could lock everyone out of the back office, themselves too
  if (user._id.equals(req.user._id) && role !== "admin") {
    return next(new ErrorHander("You can't take away your own admin rights. Another admin can.", 400));
  }
  user.role = role;
  await user.save();

  res.status(200).json({
    success: true,
    user,
  });
});

// Delete User --Admin
exports.deleteUser = catchAsyncErrors(async (req, res, next) => {
  const user = await findUser(req.params.id);
  if (user._id.equals(req.user._id)) {
    return next(new ErrorHander("You can't delete the account you're signed in with", 400));
  }

  await user.deleteOne();
  await removePictures([user.avatar]);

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
