import React from "react";
import { useSelector } from "react-redux";
import { Navigate } from "react-router-dom";
import totals from "../../utils/totals";
import Receipt from "./Receipt";
import Title from "../layout/Title";
import "../Product/Products.css";
import "./Checkout.css";

const STEPS = ["Address", "Check", "Pay"];

// The three checkout pages: the step on the left, the receipt on the counter
const LOOKS = ["label", "checked", "card"];

const Checkout = ({ step, title, below, action, children }) => {
  const { cartItems, shippingInfo } = useSelector((state) => state.cart);

  // Nothing to pay for, or nowhere to send it
  if (!cartItems.length) return <Navigate to="/cart" replace />;
  if (step > 0 && !shippingInfo.address) return <Navigate to="/shipping" replace />;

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
        <Title look={LOOKS[step]} below={below}>
          {title}
        </Title>
        {children}
      </div>
      <Receipt items={cartItems} sums={totals(cartItems)}>
        {action}
      </Receipt>
    </div>
  );
};

export default Checkout;
