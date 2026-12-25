import React from "react";
import { categoryLabel } from "../../utils/catalog";
import Photo from "./Photo";
import "./ProductPicture.css";

// A product on its lit stage. A cut-out picture stands free; any other fills the stage.
// `word` is large type that slides in behind it. With `second`, pointing at it shows the next
// picture of the same colour.
const ProductPicture = ({ product, index = 0, word, second, alt = "", children, ...rest }) => {
  const picture = product.images?.[index];
  const other = second && product.colors?.[1]?.picture !== index + 1 && product.images?.[index + 1];
  return (
    <div
      className={`stageBox${picture?.cutout ? " cutout" : ""}${other ? " two" : ""}`}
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
      {other && <Photo className="stageSecond" src={other.url} loading="lazy" width="800" height="800" />}
      {children}
    </div>
  );
};

export default ProductPicture;
