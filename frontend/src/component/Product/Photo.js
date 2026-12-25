import React, { useState } from "react";
import { smallPhoto } from "../../utils/catalog";

// A picture that steps aside when its file is missing, so visitors never see a broken one.
// With `small`, its little copy is tried first.
const Photo = ({ src, small, alt = "", fallback = null, ...rest }) => {
  const [broken, setBroken] = useState([]);
  const file = [small && smallPhoto(src), src].find((url) => url && !broken.includes(url));
  if (!file) return fallback;
  return <img src={file} alt={alt} onError={() => setBroken([...broken, file])} {...rest} />;
};

export default Photo;
