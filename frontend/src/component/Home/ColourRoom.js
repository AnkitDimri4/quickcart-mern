import React, { useState } from "react";
import { Link } from "react-router-dom";
import useFetch from "../../utils/useFetch";
import { rupees } from "../../utils/catalog";
import Photo from "../Product/Photo";
import "./ColourRoom.css";

// One product that comes in several colours. Choosing one changes the product and the room.
const ColourRoom = () => {
  const { data } = useFetch("/api/v1/products?colours=1");
  const [chosen, setChosen] = useState(0);
  const product = data?.products[0];
  if (!product) return null;

  const color = product.colors[chosen];

  return (
    <section className="colourRoom" style={{ "--accent": color.hex }}>
      <div className="wrap">
        <div>
          <h2>Pick a colour, change the room.</h2>
          <p>
            {product.name} comes in {product.colors.length} colours, for {rupees(product.price)}.
          </p>
          <div className="colourNames" role="group" aria-label="Colour">
            {product.colors.map(({ name, hex }, i) => (
              <button key={name} type="button" aria-pressed={i === chosen} onClick={() => setChosen(i)}>
                <i style={{ background: hex }} />
                {name}
              </button>
            ))}
          </div>
          <Link to={`/product/${product._id}?colour=${encodeURIComponent(color.name)}`} className="btn light">
            See it in {color.name.toLowerCase()}
          </Link>
        </div>
        <div className="colourPictures">
          {product.colors.map(({ name, picture }, i) => (
            <Photo
              key={name}
              className={i === chosen ? "on" : ""}
              src={product.images[picture]?.url}
              alt={i === chosen ? `${product.name} in ${name.toLowerCase()}` : ""}
              loading="lazy"
              width="800"
              height="800"
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default ColourRoom;
