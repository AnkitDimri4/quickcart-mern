// The sign-in cookie. Only the server can read it, and it only travels with requests from the shop's own website.
// Signing out has to name the same settings, or the browser keeps the cookie.
const settings = (req) => ({ httpOnly: true, sameSite: "lax", secure: req.secure, path: "/" });

const sendToken = (user, statusCode, res) => {
  const expires = new Date(Date.now() + process.env.COOKIE_EXPIRE * 24 * 60 * 60 * 1000);
  res
    .status(statusCode)
    .cookie("token", user.getJWTToken(), { ...settings(res.req), expires })
    .json({ success: true, user });
};

const clearToken = (res) => res.clearCookie("token", settings(res.req));

module.exports = { sendToken, clearToken };
