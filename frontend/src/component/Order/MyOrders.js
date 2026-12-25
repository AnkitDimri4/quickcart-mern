import React, { useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { clearErrors, myOrders } from "../../actions/orderAction";
import { rupees } from "../../utils/catalog";
import { useSway } from "../../utils/useSway";
import Loader from "../layout/Loader/Loader";
import MetaData from "../layout/MetaData";
import WallNotice from "../layout/WallNotice";
import Photo from "../Product/Photo";
import Rail from "../User/Rail";
import Title from "../layout/Title";
import "../Product/Products.css";
import "../User/Profile.css";
import "./MyOrders.css";

const day = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric" });

// The stops between the shop and the customer's door
const STOPS = [
  ["Processing", "Being packed"],
  ["Shipped", "On its way"],
  ["Delivered", "At your door"],
];

const nameOf = ({ orderItems }) =>
  orderItems.length > 1 ? `${orderItems[0].name} and ${orderItems.length - 1} more` : orderItems[0].name;

// One order on its rail. It slides to the stop it has reached.
const Track = ({ order }) => {
  const line = useRef(null);
  useSway(line, 1);
  const at = Math.max(0, STOPS.findIndex(([status]) => status === order.orderStatus));

  return (
    <li className="track" style={{ "--at": at / 2 }} ref={line}>
      <div className="stops" aria-hidden="true">
        {STOPS.map(([status, label], i) => (
          <span key={status} style={{ "--stop": i / 2 }} className={i === at ? "now" : undefined}>
            {label}
          </span>
        ))}
      </div>
      <div className="hang">
        <Link to={`/order/${order._id}`} className="hangTag" data-sway>
          <i className="tagShade" />
          <span className="tagCard orderTag">
            <span className="tagShot">
              <Photo src={order.orderItems[0].image} width="960" height="1200" />
            </span>
            <span className="tagName">
              <strong>{nameOf(order)}</strong>
              <span>
                <span className="srOnly">{STOPS[at][1]}. </span>
                Ordered {day.format(new Date(order.createdAt))}
              </span>
              <b>{rupees(order.totalPrice)}</b>
            </span>
          </span>
        </Link>
      </div>
    </li>
  );
};

const MyOrders = () => {
  const dispatch = useDispatch();
  const { loading, error, orders } = useSelector((state) => state.myOrders);

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearErrors());
    }
    dispatch(myOrders());
  }, [dispatch, error]);

  if (loading || !orders) return <Loader />;
  if (orders.length === 0) {
    return (
      <WallNotice page="Your orders" title="No orders yet." look="board">
        <p>When you buy something, you can follow it from here.</p>
        <Link to="/products" className="btn light">
          Go to the shop
        </Link>
      </WallNotice>
    );
  }

  const moving = orders.filter(({ orderStatus }) => orderStatus !== "Delivered");
  const home = orders
    .filter(({ orderStatus }) => orderStatus === "Delivered")
    .map((order) => ({
      name: nameOf(order),
      text: `Ordered ${day.format(new Date(order.createdAt))}`,
      to: `/order/${order._id}`,
      photo: order.orderItems[0].image,
      mark: rupees(order.totalPrice),
    }));
  const rails = Array.from({ length: Math.ceil(home.length / 5) }, (_, i) => home.slice(i * 5, i * 5 + 5));

  return (
    <div className="railPage">
      <MetaData title="Your orders | QuickCart" />
      <div className="wrap railHead">
        <Title look="board" tag={[orders.length, "order"]}>Your orders</Title>
        <p>
          <span className="srOnly">{orders.length} in all. </span>
          {moving.length ? `${moving.length} not with you yet` : "All with you"}
        </p>
        <Link to="/account" className="btn light">
          Your account
        </Link>
      </div>
      {moving.length > 0 && (
        <ul className="wrap moving" aria-label="Not with you yet">
          {moving.map((order) => (
            <Track key={order._id} order={order} />
          ))}
        </ul>
      )}
      {home.length > 0 && (
        <section className="atHome">
          <h2 className="wrap">With you</h2>
          {rails.map((tags) => (
            <Rail key={tags[0].to} label="Delivered orders" tags={tags} />
          ))}
        </section>
      )}
    </div>
  );
};

export default MyOrders;
