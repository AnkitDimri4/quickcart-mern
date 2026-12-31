const open = (src, name) =>
  new Promise((resolve, reject) => {
    const image = new Image();
    image.crossOrigin = "anonymous"; // or its colours can't be read
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`${name} can't be opened as a picture. Try a JPG or a PNG.`));
    image.src = src;
  });

// A photo from a phone is easily 5 MB, and the shop never shows it that large. This gives it back at most `most` pixels
// wide and high, as text that can be shown and sent at once.
export const readPicture = async (file, most) => {
  const image = await open(URL.createObjectURL(file), file.name);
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

// The colour all round the edge of a picture, which is what the thing in it stands in front of. Plain white, grey or black
// says nothing about the product, so then it's null.
export const edgeColour = async (src) => {
  const image = await open(src, "It").catch(() => null);
  if (!image) return null;
  const [wide, high] = [24, 30];
  const canvas = document.createElement("canvas");
  canvas.width = wide;
  canvas.height = high;
  const pen = canvas.getContext("2d", { willReadFrequently: true });
  pen.drawImage(image, 0, 0, wide, high);
  const { data } = pen.getImageData(0, 0, wide, high);

  const sum = [0, 0, 0];
  let dots = 0;
  for (let i = 0; i < wide * high; i++) {
    const [x, y] = [i % wide, Math.floor(i / wide)];
    const edge = x < 2 || y < 2 || x >= wide - 2 || y >= high - 2;
    if (edge && data[i * 4 + 3] > 200) {
      sum.forEach((_, part) => (sum[part] += data[i * 4 + part]));
      dots += 1;
    }
  }
  const colour = sum.map((part) => Math.round(part / (dots || 1)));
  if (Math.max(...colour) - Math.min(...colour) < 24) return null;
  return `#${colour.map((part) => part.toString(16).padStart(2, "0")).join("")}`;
};
