import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { rupees } from "../../utils/catalog";
import { count, dayText, daysSince, hourNow, INDIA, shortNumber, waitText } from "../../utils/office";
import useFetch from "../../utils/useFetch";
import ShopError from "../Home/ShopError";
import Loader from "../layout/Loader/Loader";
import MetaData from "../layout/MetaData";
import Photo from "../Product/Photo";
import Barcode from "./Barcode";
import OfficeNav from "./OfficeNav";
import "./Dashboard.css";

const DAYS = 30;
const PARCELS = 6; // as many as there are in the picture
const sumOf = (days) => days.reduce((sum, day) => sum + day.sum, 0);
const within = (i) => Math.min(DAYS - 1, Math.max(0, i));

const compare = (now, before) => {
  if (!now) return "Nothing sold in these 30 days";
  if (!before) return "Nothing was sold in the 30 days before";
  const percent = Math.round((now / before - 1) * 100);
  if (!percent) return "The same as the 30 days before";
  return `${Math.abs(percent)}% ${percent > 0 ? "more" : "less"} than the 30 days before`;
};

// The sheet on the cork board: what every one of the last 30 days brought in. Point at a day to read it, or go through
// them with the arrow keys.
const Sheet = ({ days }) => {
  const [at, setAt] = useState(null);
  const before = days.slice(0, DAYS);
  const now = days.slice(DAYS);
  const top = Math.max(1, ...now.map(({ sum }) => sum));
  const day = now[at];
  const text = day && `${count(day.orders, "order")}. ${rupees(Math.round(before[at].sum))} 30 days before.`;

  const point = ({ currentTarget, clientX }) => {
    const { left, width } = currentTarget.getBoundingClientRect();
    setAt(within(Math.floor(((clientX - left) / width) * DAYS)));
  };

  const step = (e) => {
    const by = { ArrowLeft: -1, ArrowRight: 1, Home: -DAYS, End: DAYS }[e.key];
    if (!by) return;
    e.preventDefault();
    setAt(within((at ?? DAYS - 1) + by));
  };

  return (
    <div className="deskSheet">
      <p>
        {day ? dayText(day.day) : "The last 30 days"}
        <strong>{rupees(Math.round(day ? day.sum : sumOf(now)))}</strong>
        {text || compare(sumOf(now), sumOf(before))}
      </p>
      <div
        className="sheetDays"
        role="slider"
        tabIndex={0}
        aria-label="Sales on each of the last 30 days"
        aria-valuemin={1}
        aria-valuemax={DAYS}
        aria-valuenow={(at ?? DAYS - 1) + 1}
        aria-valuetext={day ? `${dayText(day.day)}: ${rupees(Math.round(day.sum))}, ${text}` : "Use the arrow keys to go through the days"}
        onPointerMove={point}
        onPointerDown={point}
        onPointerLeave={() => setAt(null)}
        onBlur={() => setAt(null)}
        onKeyDown={step}
      >
        {now.map(({ day: name, sum }, i) => (
          <span key={name} className={i === at ? "here" : undefined} style={{ "--i": i }}>
            <i style={{ "--tall": sum / top }} />
          </span>
        ))}
      </div>
      <p className="sheetFoot" aria-hidden="true">
        <span>{dayText(now[0].day)}</span>
        <span>Today</span>
      </p>
    </div>
  );
};

// The hands of the clock on the wall. They show the shop's time.
const Clock = () => {
  const read = () => ((Date.now() + INDIA) / 1000) % 43200;
  const [seconds, setSeconds] = useState(read);
  const [start] = useState(() => Math.floor(read() % 60));

  useEffect(() => {
    const tick = setInterval(() => setSeconds(read()), 5000);
    return () => clearInterval(tick);
  }, []);

  return (
    <span className="deskClock" aria-hidden="true">
      <img src="/shop/office/clock.webp" alt="" />
      <span>
        <i style={{ rotate: `${seconds / 120}deg` }} />
        <i style={{ rotate: `${(seconds / 10) % 360}deg` }} />
        <i style={{ animationDelay: `-${start}s` }} />
      </span>
    </span>
  );
};

// An order that waits, as the label its parcel will get
const OrderLabel = ({ order: { _id, createdAt, orderItems, shippingInfo, user } }) => (
  <Link to={`/admin/order/${_id}`} className="label">
    <span className="labelTo">
      <small>{waitText(createdAt)}</small>
      <strong>{shippingInfo.city}</strong>
      {user?.name || "A closed account"}
    </span>
    <span className="labelThings">
      {orderItems.slice(0, 3).map(({ _id: line, image }) => (
        <Photo key={line} src={image} small width="200" height="250" />
      ))}
      <span>{count(orderItems.reduce((sum, { quantity }) => sum + quantity, 0), "thing")}</span>
    </span>
    <span className="labelFoot">
      <Barcode number={shortNumber(_id)} />
      <small>{shortNumber(_id)}</small>
    </span>
  </Link>
);

const greeting = (name) => {
  const hour = hourNow();
  if (hour < 5) return `Still up, ${name}?`;
  return `Good ${hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening"}, ${name}.`;
};

const waitingText = (toPack, first) => {
  if (!toPack) return "Every order is packed.";
  const days = daysSince(first[0].createdAt);
  const since = days < 1 ? "today" : days === 1 ? "yesterday" : `${days} days ago`;
  return toPack === 1 ? `One order to pack. It came in ${since}.` : `${toPack} orders to pack. The oldest came in ${since}.`;
};

const Dashboard = () => {
  const { user } = useSelector((state) => state.user);
  const { data, error, retry } = useFetch("/api/v1/admin/numbers");

  if (error) {
    return (
      <>
        <OfficeNav />
        <ShopError onRetry={retry} />
      </>
    );
  }
  if (!data) return <Loader />;

  const { days, best, toPack, first, onTheWay, nearlyGone, nearlyGoneCount, products, people } = data;
  const month = days.slice(DAYS);
  const orders = month.reduce((sum, day) => sum + day.orders, 0);
  const bestDay = month.reduce((a, b) => (b.sum > a.sum ? b : a));

  return (
    <div className="dashboardPage">
      <MetaData title="Back office | QuickCart" />
      <OfficeNav />

      <section className="desk">
        <div className="deskRoom">
          <i className="deskMore" style={{ backgroundImage: "url(/shop/office/room.webp)" }} />
          <div className="deskScene">
            <picture>
              <source media="(max-width: 700px)" srcSet="/shop/office/room-phone.webp" />
              <img src="/shop/office/room.webp" alt="" />
            </picture>
            <div className="deskParcels" aria-hidden="true">
              {Array.from({ length: Math.min(toPack, PARCELS) }, (_, i) => (
                <img key={i} src={`/shop/office/parcel-${i + 1}.webp`} alt="" />
              ))}
            </div>
            <Sheet days={days} />
            <Link to="/admin/orders" className="deskNote">
              <b>{toPack}</b> to pack
            </Link>
            <Link to="/admin/orders?show=way" className="deskNote">
              <b>{onTheWay}</b> on the way
            </Link>
            <a href="#nearly-gone" className="deskNote">
              <b>{nearlyGoneCount}</b> nearly gone
            </a>
          </div>
          <Clock />
          <div className="deskWords">
            <h1>
              <img src="/shop/office/title.webp" alt="Back office" />
            </h1>
            <p>
              <strong>{greeting(user.name.split(" ")[0])}</strong>
              {waitingText(toPack, first)}
            </p>
            <Link to={toPack ? `/admin/order/${first[0]._id}` : "/admin/orders"} className="btn light">
              {toPack ? "Pack the oldest" : "See all orders"}
            </Link>
          </div>
        </div>
      </section>

      {toPack > 0 && (
        <section className="wrap officePart">
          <h2>Pack these first</h2>
          {toPack > first.length && <Link to="/admin/orders">All {toPack} to pack</Link>}
          <div className="labels">
            {first.map((order) => (
              <OrderLabel key={order._id} order={order} />
            ))}
          </div>
        </section>
      )}

      <div className="wrap officePair">
        <section>
          <h2>Selling best</h2>
          {best.length ? (
            <ol className="sellers">
              {best.map(({ product, name, image, sold, sum }) => (
                <li key={product} style={{ "--share": sold / best[0].sold }}>
                  <Photo src={image} small width="200" height="250" />
                  <Link to={`/product/${product}`}>{name}</Link>
                  <span>
                    <b>{sold} sold</b> {rupees(Math.round(sum))}
                  </span>
                </li>
              ))}
            </ol>
          ) : (
            <p>Nothing was sold in the last 30 days.</p>
          )}
        </section>

        <section id="nearly-gone">
          <h2>Nearly gone</h2>
          {nearlyGone.length ? (
            <ul className="shelf">
              {nearlyGone.map(({ _id, name, image, Stock }) => (
                <li key={_id}>
                  <Link to={`/admin/product/${_id}`}>
                    <Photo src={image} small width="200" height="250" />
                    {name}
                    <b className={Stock ? undefined : "redColor"}>{Stock ? `${Stock} left` : "Sold out"}</b>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p>There's more than five of everything.</p>
          )}
        </section>
      </div>

      <dl className="wrap officeFacts">
        <div>
          <dt>Orders in 30 days</dt>
          <dd>{orders}</dd>
        </div>
        <div>
          <dt>An order is worth</dt>
          <dd>{rupees(orders ? Math.round(sumOf(month) / orders) : 0)}</dd>
        </div>
        <div>
          <dt>Best day</dt>
          <dd>{bestDay.sum ? dayText(bestDay.day) : "None yet"}</dd>
        </div>
        <div>
          <dt>In the shop</dt>
          <dd>{count(products, "product")}</dd>
        </div>
        <div>
          <dt>With an account</dt>
          <dd>{count(people, "person", "people")}</dd>
        </div>
      </dl>
    </div>
  );
};

export default Dashboard;
