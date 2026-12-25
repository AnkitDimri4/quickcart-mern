import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { clearErrors, getOrderDetails } from "../../actions/orderAction";
import { choiceText, lineKey } from "../../utils/catalog";
import Receipt from "../Cart/Receipt";
import Loader from "../layout/Loader/Loader";
import MetaData from "../layout/MetaData";
import Photo from "../Product/Photo";
import Title from "../layout/Title";
import "../Product/Products.css";
import "../Cart/Checkout.css";
import "../../styles/orders.css";

const STEPS = ["Processing", "Shipped", "Delivered"];
const NEWS = ["Getting it ready.", "On its way.", "It's with you."];

const OrderDetails = () => {
  const dispatch = useDispatch();
  const { id } = useParams();
  const { order, error, loading } = useSelector((state) => state.orderDetails);

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearErrors());
    }
    dispatch(getOrderDetails(id));
  }, [dispatch, error, id]);

  if (loading || order?._id !== id) return <Loader />;

  const { orderItems, orderStatus, shippingInfo = {}, user, paymentInfo, createdAt } = order;
  const { address, city, state, pinCode, country, phoneNo } = shippingInfo;
  const step = Math.max(0, STEPS.indexOf(orderStatus));

  return (
    <div className="counterPage">
      <MetaData title="Your order | QuickCart" />
      <div className="counterMain">
        <ol className="steps" aria-label="Order status">
          {STEPS.map((name, i) => (
            <li key={name} className={i < step ? "done" : ""} aria-current={i === step ? "step" : undefined}>
              {name}
            </li>
          ))}
        </ol>
        <Title look={["packed", "moving", "stamped"][step]}>{NEWS[step]}</Title>
        <div className="orderThings">
          {orderItems.map((item) => (
            <Link key={lineKey(item)} to={`/product/${item.product}`}>
              <Photo src={item.image} width="960" height="1200" />
              {item.name}
              <small>
                {[item.quantity > 1 && `${item.quantity} of them`, choiceText(item)].filter(Boolean).join(", ")}
              </small>
            </Link>
          ))}
        </div>
        <dl className="facts">
          <div>
            <dt>Going to</dt>
            <dd>{user?.name}</dd>
          </div>
          <div>
            <dt>Address</dt>
            <dd>{[address, city, state, pinCode, country].filter(Boolean).join(", ")}</dd>
          </div>
          <div>
            <dt>Phone</dt>
            <dd>{phoneNo}</dd>
          </div>
          <div>
            <dt>Order number</dt>
            <dd>{id}</dd>
          </div>
        </dl>
        <Link to="/orders" className="backLink">
          All your orders
        </Link>
      </div>
      <Receipt
        items={orderItems}
        date={createdAt}
        paid={paymentInfo?.status === "succeeded"}
        sums={{
          subtotal: order.itemsPrice,
          shippingCharges: order.shippingPrice,
          tax: order.taxPrice,
          totalPrice: order.totalPrice,
        }}
      />
    </div>
  );
};

export default OrderDetails;
