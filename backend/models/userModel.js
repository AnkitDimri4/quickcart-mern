const mongoose = require("mongoose");
const validator = require("validator");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const { ROLES } = require("../utils/catalog");

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, "Please Enter Your Name"],
    trim: true,
    maxLength: [60, "A name can be up to 60 letters"],
    minLength: [2, "A name needs at least 2 letters"], // Om and Raj are names too
  },
  email: {
    type: String,
    required: [true, "Please Enter Your Email"],
    unique: true,
    trim: true,
    lowercase: true, // so Me@Mail.com and me@mail.com are one account
    validate: [validator.isEmail, "Please Enter a valid Email"],
  },
  password: {
    type: String,
    required: [true, "Please Enter Your Password"],
    minLength: [8, "Password should have at least 8 characters"],
    select: false,
  },
  avatar: {
    public_id: {
      type: String,
      required: true,
    },
    url: { type: String, default: "" },
  },
  role: {
    type: String,
    enum: { values: ROLES, message: "{VALUE} isn't a role" },
    default: "user",
  },
  // Products kept for later, newest first
  saved: {
    type: [{ type: mongoose.Schema.ObjectId, ref: "Product" }],
    validate: [(list) => list.length <= 100, "You can save up to 100 products"],
    select: false,
  },
  resetPasswordToken: { type: String, select: false },
  resetPasswordExpire: { type: Date, select: false },
  passwordChangedAt: { type: Date, select: false },
}, {
  timestamps: true,
  toJSON: {
    // An account that was just made or signed in to holds these. They never leave the server.
    transform: (doc, { password, resetPasswordToken, resetPasswordExpire, passwordChangedAt, ...user }) => user,
  },
});

userSchema.pre("save", async function () {
  // Without the return, saving anything else on the account hashed the password again
  if (!this.isModified("password")) return;

  this.password = await bcrypt.hash(this.password, 10);
  if (!this.isNew) this.passwordChangedAt = new Date();
});

// JWT TOKEN
userSchema.methods.getJWTToken = function () {
  return jwt.sign({ id: this._id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE,
  });
};

// Compare Password

userSchema.methods.comparePassword = async function (password) {
  return await bcrypt.compare(password, this.password);
};

// Generating Password Reset Token
userSchema.methods.getResetPasswordToken = function () {
  // Generating Token
  const resetToken = crypto.randomBytes(20).toString("hex");

  // Hashing and adding resetPasswordToken to userSchema
  this.resetPasswordToken = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");

  this.resetPasswordExpire = Date.now() + 15 * 60 * 1000;

  return resetToken;
};

module.exports = mongoose.model("User", userSchema);