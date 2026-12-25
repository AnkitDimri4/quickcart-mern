import React, { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { categoryLabel } from "../../utils/catalog";
import Photo from "../Product/Photo";
import "./Kinds.css";

// Every kind of thing in the shop, in big letters. Its photo follows the pointer.
const Kinds = ({ kinds }) => {
  const follower = useRef(null);
  const [on, setOn] = useState(null);
  const shown = kinds.filter(({ example }) => example?.images?.length);
  if (!shown.length) return null;

  const move = (e) => {
    follower.current.style.transform = `translate3d(${e.clientX}px,${e.clientY}px,0)`;
  };

  return (
    <section className="kindList" onPointerMove={move} onPointerLeave={() => setOn(null)}>
      {shown.map(({ category, count, example }) => (
        <Link
          key={category}
          to={`/products?category=${category}`}
          onPointerEnter={(e) => setOn(e.pointerType === "mouse" ? category : null)}
        >
          <span className="wrap">
            <b>{categoryLabel(category)}</b>
            <i>{count}</i>
            <Photo small src={example.images[0].url} loading="lazy" width="88" height="110" />
          </span>
        </Link>
      ))}
      <div className={on ? "follower on" : "follower"} ref={follower} aria-hidden="true">
        <div>
          {shown.map(({ category, example }) => (
            <Photo
              key={category}
              className={category === on ? "on" : ""}
              src={example.images[0].url}
              loading="lazy"
              width="880"
              height="1100"
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default Kinds;
