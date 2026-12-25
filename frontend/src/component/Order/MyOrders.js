import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { clearErrors, myOrders } from "../../actions/orderAction";
import { rupees } from "../../utils/catalog";
import Loader from "../layout/Loader/Loader";
import MetaData from "../layout/MetaData";
import WallNotice from "../layout/WallNotice";
import Photo from "../Product/Photo";
import "../Product/Products.css";
import "../../styles/orders.css";

const day = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric" });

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
      <WallNotice page="Your orders" title="No orders yet.">
        <p>When you buy something, you can follow it from here.</p>
        <Link to="/products" className="btn light">
          Go to the shop
        </Link>
      </WallNotice>
    );
  }

  return (
    <div className="wrap shopPage">
      <MetaData title="Your orders | QuickCart" />
      <h1 className="shopTitle">Your orders</h1>
      <ul className="orderList">
        {orders.map(({ _id, orderItems, createdAt, orderStatus, totalPrice }) => (
          <li key={_id}>
            <Link to={`/order/${_id}`}>
              <span className="orderPictures">
                {orderItems.slice(0, 4).map((item, i) => (
                  <Photo key={`${item.product}${i}`} src={item.image} width="960" height="1200" />
                ))}
              </span>
              <span className="orderWords">
                <strong>
                  {orderItems[0].name}
                  {orderItems.length > 1 && ` and ${orderItems.length - 1} more`}
                </strong>
                {day.format(new Date(createdAt))}
              </span>
              <span className={orderStatus === "Delivered" ? "orderState there" : "orderState"}>{orderStatus}</span>
              <b>{rupees(totalPrice)}</b>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default MyOrders;
