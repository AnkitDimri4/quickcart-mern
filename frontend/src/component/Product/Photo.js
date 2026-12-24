import React, { useState } from "react";

// A picture that steps aside when its file is missing, so visitors never see a broken one
const Photo = ({ src, alt = "", fallback = null, ...rest }) => {
  const [broken, setBroken] = useState(null);
  if (!src || broken === src) return fallback;
  return <img src={src} alt={alt} onError={() => setBroken(src)} {...rest} />;
};

export default Photo;
