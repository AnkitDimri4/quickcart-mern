import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import axios from "../../axiosIn";
import useSend from "../../utils/useSend";
import Photo from "../Product/Photo";
import "./NearlyGone.css";

const DEEP = 6; // more of one product than this don't show behind each other

// One product on the shelf: as many pictures behind each other as there are left, and a place to add what has arrived
const Facing = ({ product: { _id, name, image, Stock, sold }, onRefill }) => {
  const [more, setMore] = useState(String(Math.max(10, sold * 2)));
  const [send, busy] = useSend();

  const refill = async (e) => {
    e.preventDefault();
    const data = await send(
      () => axios.put(`/api/v1/admin/product/${_id}/stock`, { add: Number(more) }),
      `${more} more of ${name} on the shelf`
    );
    if (data) onRefill(data.Stock);
  };

  return (
    <li style={{ backgroundImage: "url(/shop/office/board.webp)" }}>
      <Link to={`/admin/product/${_id}`} className="facing" aria-label={`Change ${name}`}>
        {!Stock && <Photo src={image} className="ghost" width="200" height="250" />}
        {Array.from({ length: Math.min(Stock, DEEP) }, (_, i) => (
          <Photo key={i} src={image} style={{ "--i": i }} width="200" height="250" />
        ))}
      </Link>
      <p className="shelfTag">
        <span>{name}</span>
        <b className={Stock ? undefined : "redColor"}>{Stock ? `${Stock} left` : "Sold out"}</b>
      </p>
      <form onSubmit={refill}>
        <span>{sold ? `${sold} sold in 30 days` : "None sold in 30 days"}</span>
        <input
          type="number"
          min="1"
          max="9999"
          step="1"
          required
          value={more}
          onChange={(e) => setMore(e.target.value)}
          aria-label={`How many more of ${name}`}
        />
        <button type="submit" className="btn quiet" disabled={busy}>
          Refill
        </button>
      </form>
    </li>
  );
};

// The shelf with what's nearly gone. Something that's refilled stays where it is until the page is left.
const NearlyGone = ({ products, total, onRefill }) => {
  const [refilled, setRefilled] = useState([]);
  const places = useRef([]);

  useEffect(() => {
    setRefilled((before) => before.filter((one) => !products.some(({ _id }) => _id === one._id)));
  }, [products]);

  const all = [...refilled, ...products.filter((one) => !refilled.some(({ _id }) => _id === one._id))];
  places.current.push(...all.map(({ _id }) => _id).filter((id) => !places.current.includes(id)));
  all.sort((a, b) => places.current.indexOf(a._id) - places.current.indexOf(b._id));

  const fill = (product, Stock) => {
    setRefilled((before) => [...before.filter(({ _id }) => _id !== product._id), { ...product, Stock }]);
    onRefill();
  };

  return (
    <section className="wrap nearlyGone" id="nearly-gone">
      <h2>Nearly gone</h2>
      <p>
        {!all.length
          ? "There's more than five of everything."
          : total > products.length
            ? `${total} products are running low. These run out first.`
            : "What people buy most often comes first."}
      </p>
      {all.length > 0 && (
        <ul>
          {all.map((product) => (
            <Facing key={product._id} product={product} onRefill={(Stock) => fill(product, Stock)} />
          ))}
        </ul>
      )}
    </section>
  );
};

export default NearlyGone;
