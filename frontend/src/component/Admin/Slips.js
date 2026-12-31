import React, { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { addressLine, choiceText, lineKey } from "../../utils/catalog";
import { count, customer, momentText, shortNumber, things } from "../../utils/office";
import Logo from "../layout/Logo";
import Photo from "../Product/Photo";
import Barcode from "./Barcode";
import "./Slips.css";

// Packing slips, a page for every order. They're only on the paper, never on the screen.
const Slips = ({ orders, onDone }) => {
  const pages = useRef(null);

  useEffect(() => {
    let gone = false;
    const pictures = [...pages.current.querySelectorAll("img")].map((img) => img.decode().catch(() => null));
    Promise.all(pictures).then(() => !gone && window.print());
    window.addEventListener("afterprint", onDone);
    return () => {
      gone = true;
      window.removeEventListener("afterprint", onDone);
    };
  }, [onDone]);

  return createPortal(
    <div className="slips" ref={pages}>
      {orders.map((order) => (
        <article key={order._id}>
          <header>
            <Logo />
            <p>
              Packing slip
              <br />
              {momentText(order.createdAt)}
            </p>
          </header>
          <div className="slipTo">
            <p>
              To
              <strong>{customer(order)}</strong>
              {addressLine(order.shippingInfo)}
              <br />
              {order.shippingInfo.phoneNo}
            </p>
            <p>
              <Barcode number={shortNumber(order._id)} />
              {shortNumber(order._id)}
            </p>
          </div>
          <ul>
            {order.orderItems.map((item) => (
              <li key={lineKey(item)}>
                <i />
                <Photo src={item.image} small width="200" height="250" />
                <span>
                  {item.name}
                  <small>{choiceText(item)}</small>
                </span>
                <b>{item.quantity}</b>
              </li>
            ))}
          </ul>
          <footer>{count(things(order), "thing")} in the box. Thank you for shopping at QuickCart.</footer>
        </article>
      ))}
    </div>,
    document.body
  );
};

export default Slips;
