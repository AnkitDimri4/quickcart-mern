import React from "react";
import { useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { choiceText, lineKey } from "../../utils/catalog";
import totals from "../../utils/totals";
import MetaData from "../layout/MetaData";
import Photo from "../Product/Photo";
import Checkout from "./Checkout";
import "../../styles/orders.css";

const ConfirmOrder = () => {
  const navigate = useNavigate();
  const { shippingInfo, cartItems } = useSelector((state) => state.cart);
  const { user } = useSelector((state) => state.user);
  const { address, city, state, pinCode, country, phoneNo } = shippingInfo;

  const goToPayment = () => {
    sessionStorage.setItem("orderInfo", JSON.stringify(totals(cartItems)));
    navigate("/process/payment");
  };

  return (
    <Checkout
      step={1}
      title="All as it should be?"
      action={
        <button type="button" className="btn" onClick={goToPayment}>
          Go to payment
        </button>
      }
    >
      <MetaData title="Check your order | QuickCart" />
      <div className="orderThings">
        {cartItems.map((item) => (
          <Link key={lineKey(item)} to={`/product/${item.product}`}>
            <Photo src={item.image} width="960" height="1200" />
            {item.name}
            <small>{[item.quantity > 1 && `${item.quantity} of them`, choiceText(item)].filter(Boolean).join(", ")}</small>
          </Link>
        ))}
      </div>
      <dl className="facts">
        <div>
          <dt>Going to</dt>
          <dd>{user.name}</dd>
        </div>
        <div>
          <dt>Address</dt>
          <dd>{[address, city, state, pinCode, country].filter(Boolean).join(", ")}</dd>
        </div>
        <div>
          <dt>Phone</dt>
          <dd>{phoneNo}</dd>
        </div>
      </dl>
      <Link to="/shipping" className="backLink">
        Change the address
      </Link>
    </Checkout>
  );
};

export default ConfirmOrder;
