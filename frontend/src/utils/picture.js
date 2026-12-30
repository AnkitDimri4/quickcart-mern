const load = (file) =>
  new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`${file.name} can't be opened as a picture. Try a JPG or a PNG.`));
    image.src = URL.createObjectURL(file);
  });

// A photo from a phone is easily 5 MB, and the shop never shows it that large. This gives it back at most `most` pixels
// wide and high, as text that can be shown and sent at once.
export const readPicture = async (file, most) => {
  const image = await load(file);
  const scale = Math.min(1, most / Math.max(image.naturalWidth, image.naturalHeight));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.naturalWidth * scale);
  canvas.height = Math.round(image.naturalHeight * scale);
  const pen = canvas.getContext("2d");
  pen.drawImage(image, 0, 0, canvas.width, canvas.height);
  URL.revokeObjectURL(image.src);

  const webp = canvas.toDataURL("image/webp", 0.88);
  if (webp.startsWith("data:image/webp")) return webp;
  // Safari can't write WebP and gives a huge PNG instead. A JPG has no see-through parts, so they turn white.
  pen.globalCompositeOperation = "destination-over";
  pen.fillStyle = "#fff";
  pen.fillRect(0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.88);
};
