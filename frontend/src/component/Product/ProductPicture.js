import React from "react";
import { categoryLabel } from "../../utils/catalog";
import { Mark } from "../layout/Logo";
import Photo from "./Photo";
import "./ProductPicture.css";

// A product's photo, on paper in the product's colour. The shop's own photos fill the frame, so the paper is only seen
// until they've loaded. Any other is shown whole.
// With `second`, pointing at it shows the next photo of the same colour.
const ProductPicture = ({ product, index = 0, second, alt = "", children, ...rest }) => {
  const picture = product.images?.[index];
  const other = second && product.colors?.[1]?.picture !== index + 1 && product.images?.[index + 1];
  const ours = picture?.url?.startsWith("/shop/");
  return (
    <div className={`shot${ours ? "" : " whole"}${other ? " two" : ""}`} style={{ background: product.accent }} {...rest}>
      <Photo
        src={picture?.url}
        alt={alt}
        loading="lazy"
        width="880"
        height="1100"
        fallback={
          <span className="shotMissing">
            <Mark />
            {categoryLabel(product.category)}
          </span>
        }
      />
      {other && <Photo className="shotSecond" src={other.url} loading="lazy" width="880" height="1100" />}
      {children}
    </div>
  );
};

export default ProductPicture;
