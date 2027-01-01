const fileUpload = require("express-fileupload");
const ErrorHander = require("./errorhander");
const { MOST } = require("./pictures");

const MB = 1024 * 1024;

// Reads a form that may hold pictures. The website sends a picture as text in a field, never as a file, so files are
// skipped. A form is kept in memory while it's read: one that's larger than `most` is refused as soon as that shows, or
// a few huge ones would bring the server down. A route names this after it has checked who is asking.
const readForm = (most) => {
  const read = fileUpload({ limits: { fieldSize: MOST, fields: 200, files: 0 } });

  return (req, res, next) => {
    if (!req.is("multipart/form-data")) return next();

    const refuse = () => {
      res.set("Connection", "close"); // the rest of it isn't wanted
      next(new ErrorHander("That's too much to send at once. Choose smaller pictures, or fewer.", 413));
    };
    if (Number(req.get("content-length")) > most) return refuse();

    // Not every request says how large it is
    let size = 0;
    const count = (chunk) => {
      size += chunk.length;
      if (size <= most) return;
      req.off("data", count);
      req.unpipe();
      req.resume();
      refuse();
    };
    req.on("data", count);
    return read(req, res, next);
  };
};

// A customer sends one small picture of themselves, the back office all pictures of a product
module.exports = { customerForm: readForm(3 * MB), officeForm: readForm(40 * MB) };
