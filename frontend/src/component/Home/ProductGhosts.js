import React, { useEffect, useState } from "react";
import { isLarge } from "../Product/mosaic";
import "../Product/ProductPicture.css";
import "./ProductCard.css";

// Empty cards in the shape of the real ones, while the products load
const ProductGhosts = ({ count = 8, mosaic }) => {
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), 4000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      <p role="status" className="ghostNote">
        {slow ? "Waking up the shop. This can take up to a minute." : "Loading products"}
      </p>
      <div className={mosaic ? "products mosaic" : "products"} aria-hidden="true">
        {Array.from({ length: count }, (_, i) => (
          <div className={mosaic && isLarge(i, count) ? "productCard ghost large" : "productCard ghost"} key={i}>
            <div className="shot" />
            <i />
            <i />
          </div>
        ))}
      </div>
    </>
  );
};

export default ProductGhosts;
