import React from "react";
import { categoryLabel } from "../../utils/catalog";
import Photo from "./Photo";
import "./ProductPicture.css";

// A product on its lit stage. A cut-out picture stands free; any other fills the stage.
// `word` is large type that slides in behind it.
const ProductPicture = ({ product, index = 0, word, alt = "", children, ...rest }) => {
  const picture = product.images?.[index];
  return (
    <div
      className={picture?.cutout ? "stageBox cutout" : "stageBox"}
      style={{ "--accent": product.accent || undefined }}
      {...rest}
    >
      {word && (
        <span className="stageWord" aria-hidden="true">
          {word}
        </span>
      )}
      <Photo
        src={picture?.url}
        alt={alt}
        loading="lazy"
        width="800"
        height="800"
        fallback={<span className="stageMissing">{categoryLabel(product.category)}</span>}
      />
      {children}
    </div>
  );
};

export default ProductPicture;
