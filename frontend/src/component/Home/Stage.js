import React, { useCallback, useRef, useState } from "react";
import { Link } from "react-router-dom";
import useAddToCart from "../../utils/useAddToCart";
import useScrollProgress from "../../utils/useScrollProgress";
import { rupees } from "../../utils/catalog";
import Photo from "../Product/Photo";

// The home page's stage. It holds still while you scroll: each product takes its turn, its
// name passes behind it, and the room changes to its colour.
const Stage = ({ products }) => {
  const [active, setActive] = useState(0);
  const section = useRef(null);
  const addToCart = useAddToCart();
  const product = products[active] || products[0];
  const count = products.length;

  const onScroll = useCallback(
    (progress) => {
      const place = Math.min(progress * count, count - 0.001);
      const index = Math.floor(place);
      const style = section.current.style;
      style.setProperty("--turn", (place - index).toFixed(4)); // 0 to 1 within one product
      style.setProperty("--all", progress.toFixed(4));
      setActive(index);
    },
    [count]
  );
  useScrollProgress(section, onScroll);

  // Without the scrolling (less motion asked for), the buttons change the product directly
  const show = (index) => {
    const travel = section.current.offsetHeight - window.innerHeight;
    if (travel < 50) return setActive(index);
    const top = section.current.getBoundingClientRect().top + window.scrollY;
    return window.scrollTo({ top: top + (travel * (index + 0.5)) / count, behavior: "smooth" });
  };

  return (
    <section className="hero" ref={section} data-pinned="true" style={{ "--count": count }}>
      <div className="heroPin">
        {products.map((item, i) => (
          <div
            key={item._id}
            className={i === active ? "heroScene on" : "heroScene"}
            style={{ "--accent": item.accent }}
            aria-hidden="true"
          >
            <span className="heroWord">{item.name}</span>
            <Photo
              className={item.images[0].cutout ? "heroProduct" : "heroProduct framed"}
              src={item.images[0].url}
              alt=""
              width="800"
              height="800"
            />
          </div>
        ))}

        <div className="wrap heroFoot">
          <div className="heroText">
            <h1>Good things, fast.</h1>
            <p>Cameras, watches, chairs, shoes and clothes in one small shop.</p>
            <Link to="/products" className="heroLink">
              Browse everything
            </Link>
          </div>

          <div className="heroBuy">
            <Link to={`/product/${product._id}`}>
              <strong>{product.name}</strong>
              <span>{rupees(product.price)}</span>
            </Link>
            {(product.sizes?.length > 0 || product.colors?.length > 1) && product.Stock > 0 ? (
              <Link to={`/product/${product._id}`} className="btn light">
                Choose yours
              </Link>
            ) : (
              <button
                type="button"
                className="btn light"
                disabled={product.Stock < 1}
                onClick={() => addToCart(product)}
              >
                {product.Stock < 1 ? "Sold out" : "Add to cart"}
              </button>
            )}
          </div>

          <div className="heroRail" role="group" aria-label="Products on the stage">
            {products.map((item, i) => (
              <button
                key={item._id}
                type="button"
                aria-label={`Show ${item.name}`}
                aria-pressed={i === active}
                onClick={() => show(i)}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Stage;
