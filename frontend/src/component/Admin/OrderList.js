import React, { useCallback, useMemo, useState } from "react";
import { flushSync } from "react-dom";
import { Link, useSearchParams } from "react-router-dom";
import { rupees } from "../../utils/catalog";
import { customer, dayText, shortNumber, STEPS, things, waitText } from "../../utils/office";
import { saveTable } from "../../utils/table";
import useFetch from "../../utils/useFetch";
import ShopError from "../Home/ShopError";
import Loader from "../layout/Loader/Loader";
import MetaData from "../layout/MetaData";
import Photo from "../Product/Photo";
import NextStep from "./NextStep";
import OfficeNav from "./OfficeNav";
import Slips from "./Slips";
import "./Orders.css";

const LISTS = [
  ["pack", "To pack", "Nothing to pack. Every order is on its way or delivered."],
  ["way", "On the way", "Nothing is on its way."],
  ["there", "Delivered", "Nothing has been delivered yet."],
  ["all", "All", "No orders yet."],
];
const AT_ONCE = 25;

// Everything about an order that somebody might look for
const wordsOf = (order) =>
  [
    order._id,
    customer(order),
    order.user?.email,
    order.shippingInfo.city,
    order.shippingInfo.state,
    order.shippingInfo.phoneNo,
    ...order.orderItems.map(({ name }) => name),
  ]
    .join(" ")
    .toLowerCase();

const has = (order, words) => {
  const text = wordsOf(order);
  return words.every((word) => text.includes(word));
};

const saveOrders = (orders) =>
  saveTable("quickcart-orders.csv", [
    ["Order", "Date", "Status", "Customer", "Email", "City", "Country", "Things", "Subtotal", "GST", "Shipping", "Total"],
    ...orders.map((order) => [
      shortNumber(order._id),
      order.createdAt.slice(0, 10),
      order.orderStatus,
      customer(order),
      order.user?.email,
      order.shippingInfo.city,
      order.shippingInfo.country,
      order.orderItems.map(({ name, quantity }) => `${quantity} x ${name}`).join("; "),
      order.itemsPrice,
      order.taxPrice,
      order.shippingPrice,
      order.totalPrice,
    ]),
  ]);

// The other rows glide into the gap, where the browser can do that
const smoothly = (change) => {
  if (!document.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) change();
  else document.startViewTransition(() => flushSync(change));
};

// Such as "2 × Road Jacket and 1 more"
const inside = (order) => {
  if (!order.orderItems.length) return "Nothing in it";
  const [{ name, quantity }] = order.orderItems;
  const more = things(order) - quantity;
  return `${quantity > 1 ? `${quantity} × ` : ""}${name}${more ? ` and ${more} more` : ""}`;
};

const Row = ({ order, onChange }) => (
  <li style={{ viewTransitionName: `order-${order._id}` }}>
    <Link to={`/admin/order/${order._id}`}>
      <span className="rowPhotos">
        {order.orderItems.slice(0, 3).map(({ _id, image }) => (
          <Photo key={_id} src={image} small width="200" height="250" />
        ))}
      </span>
      <span className="rowTo">
        <strong>{order.shippingInfo.city}</strong>
        {customer(order)}
      </span>
      <span className="rowThings">
        {inside(order)}
        <small>
          {order.orderStatus === "Processing" ? waitText(order.createdAt) : `Ordered ${dayText(order.createdAt)}`}
        </small>
      </span>
      <b>{rupees(order.totalPrice)}</b>
    </Link>
    <span className="rowStep">
      {STEPS[order.orderStatus].next ? <NextStep order={order} onChange={onChange} /> : `Delivered ${order.deliveredAt ? dayText(order.deliveredAt) : ""}`}
    </span>
  </li>
);

const OrderList = () => {
  const { data, error, retry } = useFetch("/api/v1/admin/orders");
  const [query, setQuery] = useSearchParams();
  const [changed, setChanged] = useState({});
  const [shown, setShown] = useState(AT_ONCE);
  const [slips, setSlips] = useState(null);
  const printed = useCallback(() => setSlips(null), []);

  const list = LISTS.some(([name]) => name === query.get("show")) ? query.get("show") : "pack";
  const find = query.get("find") || "";

  // The orders that fit the search, in the list each of them is under
  const found = useMemo(() => {
    const words = find.toLowerCase().split(/\s+/).filter(Boolean);
    const all = (data?.orders || []).map((order) => changed[order._id] || order).filter((order) => has(order, words));
    const under = (name) => all.filter(({ orderStatus }) => STEPS[orderStatus].list === name);
    return { pack: under("pack").reverse(), way: under("way"), there: under("there"), all }; // what waits longest is packed first
  }, [data, changed, find]);

  const go = (to) => {
    const next = { show: list, find, ...to };
    setQuery(Object.fromEntries(Object.entries(next).filter(([, value]) => value)), { replace: true });
    setShown(AT_ONCE);
  };

  const orders = found[list];

  return (
    <div className="ordersPage">
      <MetaData title="Orders | Back office" />
      <OfficeNav />
      <h1 className="ordersTitle">
        <img src="/shop/office/orders.webp" alt="Orders" />
      </h1>

      {error && <ShopError onRetry={retry} />}
      {!error && !data && <Loader />}
      {data && (
        <div className="wrap">
          <div className="ordersBar">
            <div className="ordersLists" role="group" aria-label="Which orders">
              {LISTS.map(([name, label]) => (
                <button key={name} type="button" aria-pressed={name === list} onClick={() => go({ show: name })}>
                  {label} <b>{found[name].length}</b>
                </button>
              ))}
            </div>
            <input
              type="search"
              value={find}
              onChange={(e) => go({ find: e.target.value })}
              placeholder="Name, city, product or number"
              aria-label="Find an order"
            />
          </div>

          {orders.length ? (
            <ul className="orderRows">
              {orders.slice(0, shown).map((order) => (
                <Row
                  key={order._id}
                  order={order}
                  onChange={(next) => smoothly(() => setChanged((before) => ({ ...before, [next._id]: next })))}
                />
              ))}
            </ul>
          ) : (
            <div className="ordersNone">
              <p>{find ? `No order here fits “${find}”.` : LISTS.find(([name]) => name === list)[2]}</p>
              {find && (
                <button type="button" className="btn quiet" onClick={() => go({ find: "" })}>
                  Clear the search
                </button>
              )}
            </div>
          )}

          {orders.length > 0 && (
            <div className="ordersFoot">
              {orders.length > shown && (
                <button type="button" className="btn" onClick={() => setShown(shown + AT_ONCE)}>
                  Show more
                </button>
              )}
              {list === "pack" && (
                <button type="button" className="btn quiet" onClick={() => setSlips(orders)}>
                  Print {orders.length === 1 ? "the packing slip" : `${orders.length} packing slips`}
                </button>
              )}
              <button type="button" className="btn quiet" onClick={() => saveOrders(orders)}>
                Save this list for Excel
              </button>
            </div>
          )}
        </div>
      )}
      {slips && <Slips orders={slips} onDone={printed} />}
    </div>
  );
};

export default OrderList;
