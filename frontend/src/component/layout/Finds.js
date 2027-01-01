import React from "react";
import { Link } from "react-router-dom";
import { categoryLabel, rupees, smallPhoto } from "../../utils/catalog";
import { pieces } from "../../utils/finder";
import Photo from "../Product/Photo";
import "./Finds.css";

// The magnifying glass lies on the thing you point at
const Glass = ({ product: { _id, image, price } }) => (
  <div className="findsGlass" aria-hidden="true">
    <span style={{ backgroundImage: `url(${smallPhoto(image)})` }}>
      <img key={_id} src={image} alt="" />
    </span>
    <b className="priceTag">{rupees(price)}</b>
  </div>
);

// What fits the words in a search field, while they're typed (utils/useFinder.js)
const Finds = ({ id, found, text, at, all, onPoint, onLeave }) => {
  const { products, places, count, meant } = found;
  const words = text.trim();

  return (
    // The field keeps the focus, or Safari would close this before a press counts
    <div className="finds" onMouseDown={(e) => e.preventDefault()}>
      {count > 0 && <Glass product={products[at] || products[0]} />}
      <div className="findsList">
        <p role="status" className={meant || !count ? "findsSaid" : "srOnly"}>
          {!count ? `Nothing here fits “${words}”.` : meant ? `Nothing fits “${words}”. This is for “${meant}”.` : `${count} found`}
        </p>
        {places.length > 0 && (
          <p className="findsPlaces">
            {places.map(({ to, name, count: things }) => (
              <Link key={to} to={to} tabIndex={-1} onClick={onLeave}>
                {name}
                {things && <small>{things}</small>}
              </Link>
            ))}
          </p>
        )}
        <div role="listbox" id={id} aria-label="Products">
          {products.map(({ _id, name, brand, category, image, price, Stock }, i) => (
            <Link
              key={_id}
              id={`${id}${i}`}
              to={`/product/${_id}`}
              role="option"
              aria-selected={i === at}
              tabIndex={-1}
              className="find"
              onPointerMove={() => i !== at && onPoint(i)}
              onClick={onLeave}
            >
              <Photo src={image} small width="200" height="250" loading="lazy" fallback={<i />} />
              <span>
                <strong>{pieces(name, meant || text).map(([part, on], n) => (on ? <mark key={n}>{part}</mark> : part))}</strong>
                <small>{[categoryLabel(category), brand].filter(Boolean).join(", ")}</small>
              </span>
              <b>{Stock ? rupees(price) : "Sold out"}</b>
            </Link>
          ))}
          {count > 0 && (
            <Link
              id={`${id}${products.length}`}
              to={all}
              role="option"
              aria-selected={at === products.length}
              tabIndex={-1}
              className="find findAll"
              onPointerMove={() => at !== products.length && onPoint(products.length)}
              onClick={onLeave}
            >
              See all results
            </Link>
          )}
        </div>
        {!count && (
          <Link to="/products" tabIndex={-1} className="find findAll" onClick={onLeave}>
            See everything
          </Link>
        )}
      </div>
    </div>
  );
};

export default Finds;
