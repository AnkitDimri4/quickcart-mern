import React, { useCallback, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import axios from "../../axiosIn";
import { addressLine, choiceText, lineKey } from "../../utils/catalog";
import { customer, momentText, shortNumber, STEPS, waitText } from "../../utils/office";
import useFetch from "../../utils/useFetch";
import useSend from "../../utils/useSend";
import Receipt from "../Cart/Receipt";
import ShopError from "../Home/ShopError";
import Loader from "../layout/Loader/Loader";
import MetaData from "../layout/MetaData";
import Photo from "../Product/Photo";
import AskTwice from "./AskTwice";
import Barcode from "./Barcode";
import NextStep from "./NextStep";
import OfficeNav from "./OfficeNav";
import Slips from "./Slips";
import "../Cart/Checkout.css";
import "./Orders.css";

// What's in the box already is kept in this browser, so packing can go on after a phone call
const boxKey = (id) => `packed-${id}`;
const readBox = (id) => {
  try {
    return JSON.parse(localStorage.getItem(boxKey(id))) || [];
  } catch {
    return [];
  }
};

const Stamp = ({ time, children }) => (
  <li>
    {children}
    {time && <small>{momentText(time)}</small>}
  </li>
);

const OneOrder = ({ id }) => {
  const navigate = useNavigate();
  const { data, error, status, retry } = useFetch(`/api/v1/order/${encodeURIComponent(id)}`);
  const [changed, setChanged] = useState(null);
  const [box, setBox] = useState(() => readBox(id));
  const [slips, setSlips] = useState(null);
  const [send, busy] = useSend();
  const printed = useCallback(() => setSlips(null), []);
  const order = changed || data?.order;

  if (error) {
    return status === 404 || status === 400 ? (
      <div className="notice">
        <h1>There's no order with this number</h1>
        <Link to="/admin/orders" className="btn">
          All orders
        </Link>
      </div>
    ) : (
      <ShopError onRetry={retry} />
    );
  }
  if (!order) return <Loader />;

  const { orderItems, orderStatus, shippingInfo, user, paymentInfo } = order;
  const packing = orderStatus === "Processing";
  const left = orderItems.filter((item) => !box.includes(lineKey(item))).length;

  const tick = (key) => {
    const next = box.includes(key) ? box.filter((one) => one !== key) : [...box, key];
    setBox(next);
    localStorage.setItem(boxKey(id), JSON.stringify(next));
  };

  const change = (next) => {
    setChanged(next);
    localStorage.removeItem(boxKey(id));
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText([customer(order), addressLine(shippingInfo), shippingInfo.phoneNo].join("\n"));
      toast.success("The address is copied");
    } catch {
      toast.error("Your browser didn't let us copy it");
    }
  };

  const remove = async () => {
    if (!(await send(() => axios.delete(`/api/v1/admin/order/${id}`), "The order is deleted"))) return;
    localStorage.removeItem(boxKey(id));
    navigate("/admin/orders", { replace: true });
  };

  return (
    <>
      <section className="carton">
        <img src="/shop/office/carton.webp" alt="" />
        <div className="wrap">
          <div className="label sticker">
            <h1 className="labelTo">
              <small>To</small>
              <strong>{customer(order)}</strong>
            </h1>
            <address>
              {addressLine(shippingInfo)}
              <br />
              {shippingInfo.phoneNo}
            </address>
            <div className="labelFoot">
              <Barcode number={shortNumber(id)} />
              <small>
                <span>{shortNumber(id)}</span>
                <span>{packing ? waitText(order.createdAt) : `Ordered ${momentText(order.createdAt)}`}</span>
              </small>
            </div>
          </div>
          <div className="cartonSide">
            <ol className="stamps">
              {paymentInfo.status === "succeeded" && <Stamp time={order.paidAt}>Paid</Stamp>}
              {!packing && <Stamp time={order.shippedAt}>Sent</Stamp>}
              {orderStatus === "Delivered" && <Stamp time={order.deliveredAt}>Delivered</Stamp>}
            </ol>
            {STEPS[orderStatus].next ? (
              <NextStep order={order} onChange={change} />
            ) : (
              <Link to="/admin/orders" className="btn">
                Orders to pack
              </Link>
            )}
          </div>
        </div>
      </section>

      <div className="counterPage orderPage">
        <div className="counterMain">
          <h2>{packing ? "Put these in the box" : "In the box"}</h2>
          <ul className="packList">
            {orderItems.map((item) => {
              const key = lineKey(item);
              const Line = packing ? "label" : "div";
              return (
                <li key={key}>
                  <Line className={packing && box.includes(key) ? "packed" : undefined}>
                    {packing && <input type="checkbox" checked={box.includes(key)} onChange={() => tick(key)} />}
                    <Photo src={item.image} small width="200" height="250" />
                    <span>
                      {item.name}
                      <small>{choiceText(item)}</small>
                    </span>
                    {item.quantity > 1 && <b>× {item.quantity}</b>}
                  </Line>
                </li>
              );
            })}
          </ul>
          {packing && (
            <p role="status">{left ? `${orderItems.length - left} of ${orderItems.length} in the box.` : "Everything is in. Close it and send it off."}</p>
          )}

          <div className="orderTools">
            <button type="button" className="btn quiet" onClick={() => setSlips([order])}>
              Print the packing slip
            </button>
            <button type="button" className="btn quiet" onClick={copy}>
              Copy the address
            </button>
          </div>

          <dl className="facts">
            {user?.email && (
              <div>
                <dt>Email</dt>
                <dd>
                  <a href={`mailto:${user.email}`}>{user.email}</a>
                </dd>
              </div>
            )}
            <div>
              <dt>Phone</dt>
              <dd>
                <a href={`tel:${String(shippingInfo.phoneNo).replace(/[^+\d]/g, "")}`}>{shippingInfo.phoneNo}</a>
              </dd>
            </div>
            <div>
              <dt>Order number</dt>
              <dd>{id}</dd>
            </div>
            <div>
              <dt>Payment at Stripe</dt>
              <dd>{paymentInfo.id}</dd>
            </div>
          </dl>

          <p className="orderDelete">
            <AskTwice question="Yes, delete it for good" onYes={remove} busy={busy} className="btn quiet">
              Delete this order
            </AskTwice>
            {packing && "Its things go back on the shelf."}
          </p>
        </div>
        <Receipt
          items={orderItems}
          date={order.createdAt}
          paid={paymentInfo.status === "succeeded"}
          sums={{
            subtotal: order.itemsPrice,
            shippingCharges: order.shippingPrice,
            tax: order.taxPrice,
            totalPrice: order.totalPrice,
          }}
        />
      </div>
      {slips && <Slips orders={slips} onDone={printed} />}
    </>
  );
};

const ProcessOrder = () => {
  const { id } = useParams();

  return (
    <div className="ordersPage">
      <MetaData title="Order | Back office" />
      <OfficeNav />
      <OneOrder key={id} id={id} />
    </div>
  );
};

export default ProcessOrder;
