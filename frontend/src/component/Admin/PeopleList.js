import React, { useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import axios from "../../axiosIn";
import { rupees } from "../../utils/catalog";
import { count, dateText, shortNumber } from "../../utils/office";
import smoothly from "../../utils/smoothly";
import useAddress from "../../utils/useAddress";
import useFetch from "../../utils/useFetch";
import useSend from "../../utils/useSend";
import ShopError from "../Home/ShopError";
import Loader from "../layout/Loader/Loader";
import MetaData from "../layout/MetaData";
import Photo from "../Product/Photo";
import AskTwice from "./AskTwice";
import OfficeNav from "./OfficeNav";
import OfficeTitle from "./OfficeTitle";
import "./PeopleList.css";

const AT_ONCE = 24;
const FIRST = { show: "all", sort: "new", find: "" };
const BANDS = ["#ef5b3c", "#12a184", "#4a8fd6", "#8f6cf0", "#ff5c9c", "#f58a2c"];
const WAYS = { Processing: "being packed", Shipped: "on its way", Delivered: "delivered" };

const LISTS = [
  ["all", "All", () => true],
  ["work", "Work here", ({ role }) => role === "admin"],
  ["shop", "Shop here", ({ role }) => role !== "admin"],
];
const SORTS = {
  new: ["Newest first", (a, b) => new Date(b.createdAt) - new Date(a.createdAt)],
  most: ["Bought the most", (a, b) => b.spent - a.spent],
  name: ["By name", (a, b) => a.name.localeCompare(b.name)],
};

const initials = (name) =>
  name
    .trim()
    .split(/\s+/)
    .map((word) => word[0])
    .filter((_, i, all) => !i || i === all.length - 1)
    .join("")
    .toUpperCase();

// Everybody keeps their colour, because it comes from their id
const bandOf = (id) => BANDS[parseInt(id.slice(-4), 16) % BANDS.length];

// A name badge on a hook. Turned round, it shows what they bought and what the shop can do.
const Badge = ({ person, isMe, turned, onTurn, onChange, onGone }) => {
  const { _id, name, email, role, avatar, createdAt, orders, spent } = person;
  const [send, busy] = useSend();
  const staff = role === "admin";
  const url = `/api/v1/admin/user/${_id}`;

  const setRole = async (next, done) => {
    if (await send(() => axios.put(url, { role: next }), done)) onChange({ role: next });
  };
  const remove = async () => {
    if (await send(() => axios.delete(url), `${name}'s account is deleted`)) onGone();
  };

  return (
    <li className={`badge${staff ? " staff" : ""}${turned ? " turned" : ""}`} style={{ "--band": staff ? "var(--green)" : bandOf(_id), viewTransitionName: `badge-${_id}` }}>
      <i />
      <div className="badgeCard">
        <button type="button" className="badgeFront" onClick={onTurn} aria-expanded={turned} inert={turned ? "" : undefined}>
          <small>{staff ? "Works here" : "Shops here"}</small>
          <span className="badgeFace">
            {initials(name)}
            <Photo src={avatar?.url} loading="lazy" width="200" height="200" />
          </span>
          <strong>{name}</strong>
          <span>{isMe ? "This is you" : orders.length ? `${count(orders.length, "order")}, ${rupees(spent)}` : "No orders yet"}</span>
        </button>
        <div className="badgeBack" inert={turned ? undefined : ""}>
          <strong>{name}</strong>
          <a href={`mailto:${email}`}>{email}</a>
          <p>Here since {dateText(createdAt)}</p>
          {orders.length > 0 && (
            <ul>
              {orders.slice(0, orders.length > 3 ? 2 : 3).map((order) => (
                <li key={order._id}>
                  <Link to={`/admin/order/${order._id}`}>{shortNumber(order._id)}</Link> {WAYS[order.orderStatus]}
                </li>
              ))}
              {orders.length > 3 && (
                <li>
                  <Link to={`/admin/orders?show=all&find=${encodeURIComponent(name)}`}>All {orders.length} orders</Link>
                </li>
              )}
            </ul>
          )}
          <div>
            {!isMe &&
              (staff ? (
                <AskTwice className="plain" question="Really take it back?" busy={busy} onYes={() => setRole("user", `${name} doesn't work here any more`)}>
                  Take back their key
                </AskTwice>
              ) : (
                <AskTwice className="plain" question="Really let them in?" busy={busy} onYes={() => setRole("admin", `${name} works here now`)}>
                  Give them the key
                </AskTwice>
              ))}
            {!isMe && (
              <AskTwice className="plain danger" question="Really delete it?" busy={busy} onYes={remove}>
                Delete the account
              </AskTwice>
            )}
            <button type="button" className="plain" onClick={onTurn}>
              Turn it round
            </button>
          </div>
        </div>
      </div>
    </li>
  );
};

const PeopleList = () => {
  const { data, error, retry } = useFetch("/api/v1/admin/users");
  const shop = useFetch("/api/v1/admin/orders");
  const me = useSelector((state) => state.user.user?._id);
  const [{ show, sort, find }, go] = useAddress(FIRST);
  const [changed, setChanged] = useState({}); // null for an account that's deleted
  const [turned, setTurned] = useState(null);
  const [shown, setShown] = useState(AT_ONCE);

  const orders = useMemo(() => {
    const by = {};
    (shop.data?.orders || []).forEach((order) => (by[order.user?._id] ??= []).push(order));
    return by;
  }, [shop.data]);

  const people = (data?.users || [])
    .filter(({ _id }) => changed[_id] !== null)
    .map((one) => ({ ...one, ...changed[one._id], orders: orders[one._id] || [] }))
    .map((one) => ({ ...one, spent: one.orders.reduce((sum, { totalPrice }) => sum + totalPrice, 0) }));
  const words = find.toLowerCase().split(/\s+/).filter(Boolean);
  const found = people.filter(({ name, email }) => words.every((word) => `${name} ${email}`.toLowerCase().includes(word)));
  const list = LISTS.find(([key]) => key === show) || LISTS[0];
  const order = SORTS[sort] ? sort : FIRST.sort;
  const badges = found.filter(list[2]).sort(SORTS[order][1]);

  const change = (to) => {
    go(to);
    setShown(AT_ONCE);
  };
  const again = () => {
    retry();
    shop.retry();
  };

  return (
    <div>
      <MetaData title="People | Back office" />
      <OfficeNav />
      <OfficeTitle picture="people" sizes={[[2400, 640], [1080, 968]]}>
        People
      </OfficeTitle>

      {error || shop.error ? (
        <ShopError onRetry={again} />
      ) : !data || !shop.data ? (
        <Loader />
      ) : (
        <div className="wrap">
          <div className="officeBar">
            <div className="officeLists" role="group" aria-label="Which people">
              {LISTS.map(([key, label, fits]) => (
                <button key={key} type="button" aria-pressed={key === list[0]} onClick={() => smoothly(() => change({ show: key }))}>
                  {label} <b>{found.filter(fits).length}</b>
                </button>
              ))}
            </div>
            <input
              type="search"
              className="officeFind"
              value={find}
              onChange={(e) => change({ find: e.target.value })}
              placeholder="Name or email"
              aria-label="Find somebody"
            />
            <select className="officeSort" value={order} onChange={({ target: { value } }) => smoothly(() => change({ sort: value }))} aria-label="Order of the badges">
              {Object.entries(SORTS).map(([key, [label]]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          {badges.length > 0 ? (
            <ul className="badges">
              {badges.slice(0, shown).map((person) => (
                <Badge
                  key={person._id}
                  person={person}
                  isMe={person._id === me}
                  turned={turned === person._id}
                  onTurn={() => setTurned(turned === person._id ? null : person._id)}
                  onChange={(next) => setChanged((now) => ({ ...now, [person._id]: { ...now[person._id], ...next } }))}
                  onGone={() => smoothly(() => setChanged((now) => ({ ...now, [person._id]: null })))}
                />
              ))}
            </ul>
          ) : (
            <p className="officeNone">Nobody fits that.</p>
          )}
          <div className="officeFoot">
            {badges.length > shown && (
              <button type="button" className="btn quiet" onClick={() => setShown(shown + AT_ONCE)}>
                Show more
              </button>
            )}
            <p>A name or an email is only changed by its owner, under “Your account”. When an account is deleted, its orders and reviews stay.</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default PeopleList;
