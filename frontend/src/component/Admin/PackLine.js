import React, { useState } from "react";
import { Link } from "react-router-dom";
import { rupees } from "../../utils/catalog";
import { count, customer, shortNumber, things, waitText } from "../../utils/office";
import Photo from "../Product/Photo";
import Barcode from "./Barcode";
import NextStep from "./NextStep";
import "./PackLine.css";

// How long a carton takes to close, and then to roll away
const CLOSING = 600;
const LEAVING = 900;
const wait = (time) => new Promise((done) => setTimeout(done, time));

// An order as the carton it goes into, with its things looking out. Marked as sent, it closes and leaves.
const Carton = ({ order, onGone }) => {
  const [state, setState] = useState("open");
  const size = things(order) > 2 ? "large" : "small";
  const picture = (part) => `/shop/office/carton-${size}-${part}.webp`;

  const leave = async () => {
    setState("closed");
    await wait(CLOSING);
    setState("closed leaving");
    await wait(LEAVING);
    onGone();
  };

  return (
    <li className={`${size} ${state}`} style={{ viewTransitionName: `carton-${order._id}` }}>
      <Link to={`/admin/order/${order._id}`} className="cartonPicture">
        <img src={picture("back")} alt="" />
        <span className="cartonThings">
          {order.orderItems.slice(0, 3).map(({ _id, image }) => (
            <Photo key={_id} src={image} small width="200" height="250" />
          ))}
        </span>
        <img src={picture("front")} alt="" />
        <img src={picture("shut")} alt="" className="cartonShut" />
        <span className="cartonLabel">
          <strong>{order.shippingInfo.city}</strong>
          {customer(order)}
          <Barcode number={shortNumber(order._id)} />
        </span>
      </Link>
      <p>
        <b>{waitText(order.createdAt)}</b>
        {count(things(order), "thing")} for {rupees(order.totalPrice)}
      </p>
      {state === "open" && <NextStep order={order} onChange={leave} />}
    </li>
  );
};

// The orders that wait longest, on the roller belt
const PackLine = ({ orders, toPack, onGone }) => (
  <section className="packLine">
    <div className="wrap packHead">
      <h2>{toPack ? "Pack these first" : "Everything is packed"}</h2>
      <Link to="/admin/orders">{toPack > orders.length ? `All ${toPack} to pack` : "All orders"}</Link>
    </div>
    <ul style={{ backgroundImage: "url(/shop/office/belt.webp)" }}>
      {orders.map((order) => (
        <Carton key={order._id} order={order} onGone={onGone} />
      ))}
      {!toPack && <li className="packNone">New orders roll in here by themselves.</li>}
    </ul>
  </section>
);

export default PackLine;
