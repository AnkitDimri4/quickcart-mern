import React, { useEffect, useState } from "react";
import "../Product/ProductPicture.css";
import "./ProductCard.css";

// Empty cards in the shape of the real ones, while the products load
const ProductGhosts = ({ count = 8 }) => {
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
      <div className="products" aria-hidden="true">
        {Array.from({ length: count }, (_, i) => (
          <div className="productCard ghost" key={i}>
            <div className="stageBox" />
            <i />
            <i />
          </div>
        ))}
      </div>
    </>
  );
};

export default ProductGhosts;
