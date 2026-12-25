import React, { useState } from "react";
import { Link } from "react-router-dom";
import useFetch from "../../utils/useFetch";
import { rupees } from "../../utils/catalog";
import Photo from "../Product/Photo";
import "./ColourRoom.css";

// How many of a product's colours have photos of their own
const roomsOf = ({ colors }) => new Set(colors.map(({ picture }) => picture)).size;

// The product with the most colours that are each photographed in a room of their own.
// Choosing a colour opens its room wider.
const ColourRoom = () => {
  const { data } = useFetch("/api/v1/products?colours=1");
  const [chosen, setChosen] = useState(0);
  const [product] = [...(data?.products || [])].sort((a, b) => roomsOf(b) - roomsOf(a));
  if (!product || roomsOf(product) < 2) return null;

  const { colors, images } = product;
  return (
    <section className="colourRoom">
      <div className="wrap homeHead">
        <h2 className="pageTitle">One {categoryWord(product.name)}, {inWords(colors.length)} moods.</h2>
        <p>
          {product.name}, {rupees(product.price)}. <Link to={address(product, colors[chosen])}>See it in {colors[chosen].name.toLowerCase()}</Link>
        </p>
      </div>
      <div className="rooms" role="group" aria-label="Colour">
        {colors.map((color, i) => (
          <button key={color.name} type="button" aria-pressed={i === chosen} onClick={() => setChosen(i)}>
            <Photo src={images[color.picture]?.url} loading="lazy" width="880" height="1100" />
            <span>{color.name}</span>
          </button>
        ))}
      </div>
    </section>
  );
};

const inWords = (n) => ["no", "one", "two", "three", "four", "five", "six"][n] || n;
const categoryWord = (name) => name.split(" ").pop().toLowerCase();
const address = ({ _id }, { name }) => `/product/${_id}?colour=${encodeURIComponent(name)}`;

export default ColourRoom;
