const cloudinary = require("cloudinary");
const ErrorHander = require("./errorhander");

// The most one field of a form can hold. What's longer is cut off, so a picture this long is a broken one.
// The website makes pictures much smaller than this before it sends them.
const MOST = 8 * 1024 * 1024;
const NO_PICTURE = "default_avatar"; // the page shows its own placeholder for these

// Only a picture chosen on the page is uploaded: never an address or a path sent in its place
const isPicture = (picture) =>
  typeof picture === "string" && /^data:image\/(png|jpe?g|webp|gif|avif);base64,/.test(picture);

const savePicture = async (picture, options) => {
  if (picture.length >= MOST) throw new ErrorHander("That picture is too large. Choose a smaller one.", 413);
  try {
    const { public_id, secure_url } = await cloudinary.v2.uploader.upload(picture, options);
    return { public_id, url: secure_url };
  } catch (error) {
    console.error(error);
    throw new ErrorHander("The picture couldn't be uploaded. Please try again.", 502);
  }
};

// Removes pictures nobody needs any more. When that fails, an unused picture stays behind: no reason to stop anyone.
// A sample's picture is a file of the website, so there's nothing to remove.
const removePictures = (pictures) =>
  Promise.all(
    pictures
      .filter(({ public_id }) => public_id && public_id !== NO_PICTURE && !public_id.startsWith("samples/"))
      .map(({ public_id }) => cloudinary.v2.uploader.destroy(public_id).catch((error) => console.error(error)))
  );

module.exports = { MOST, NO_PICTURE, isPicture, savePicture, removePictures };
