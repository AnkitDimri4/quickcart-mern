import React from "react";
import { useSelector } from "react-redux";
import totals from "../../utils/totals";
import Receipt from "./Receipt";
import "../Product/Products.css";
import "./Checkout.css";

const STEPS = ["Address", "Check", "Pay"];

// The three checkout pages: the step on the left, the receipt on the counter
const Checkout = ({ step, title, action, children }) => {
  const { cartItems } = useSelector((state) => state.cart);
  return (
    <div className="counterPage">
      <div className="counterMain">
        <ol className="steps" aria-label="Checkout">
          {STEPS.map((name, i) => (
            <li key={name} className={i < step ? "done" : ""} aria-current={i === step ? "step" : undefined}>
              {name}
            </li>
          ))}
        </ol>
        <h1 className="shopTitle">{title}</h1>
        {children}
      </div>
      <Receipt items={cartItems} sums={totals(cartItems)}>
        {action}
      </Receipt>
    </div>
  );
};

export default Checkout;
