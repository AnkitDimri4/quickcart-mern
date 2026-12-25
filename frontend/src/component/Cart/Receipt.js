import React from "react";
import { choiceText, lineKey, rupees } from "../../utils/catalog";
import Logo from "../layout/Logo";
import "./Receipt.css";

const clock = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" });

// The till receipt on the counter: what's being bought and what it comes to
const Receipt = ({ items, sums, date, paid, children }) => (
  <aside className="counter" aria-label="Receipt">
    <div className="receipt">
      <p className="receiptName">
        <Logo />
      </p>
      <p className="receiptDate">{clock.format(date ? new Date(date) : new Date())}</p>
      <dl>
        {items.map((item) => (
          <div key={lineKey(item)}>
            <dt>
              {item.quantity} × {item.name}
              {choiceText(item) && <small>{choiceText(item)}</small>}
            </dt>
            <dd>{rupees(item.price * item.quantity)}</dd>
          </div>
        ))}
      </dl>
      <dl>
        <div>
          <dt>Subtotal</dt>
          <dd>{rupees(sums.subtotal)}</dd>
        </div>
        <div>
          <dt>Shipping</dt>
          <dd>{sums.shippingCharges ? rupees(sums.shippingCharges) : "Free"}</dd>
        </div>
        <div>
          <dt>GST, 18%</dt>
          <dd>{rupees(sums.tax)}</dd>
        </div>
      </dl>
      <p className="receiptTotal">
        Total <strong>{rupees(sums.totalPrice)}</strong>
      </p>
      {paid && <span className="stamp">Paid</span>}
      {children}
    </div>
  </aside>
);

export default Receipt;
