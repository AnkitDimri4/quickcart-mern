import React from "react";
import { Link } from "react-router-dom";
import MetaData from "../layout/MetaData";
import "../layout/BigNotice.css";

const OrderSuccess = () => (
  <div className="bigNotice">
    <MetaData title="Order placed | QuickCart" />
    <span aria-hidden="true">Done</span>
    <h1>Your order is in.</h1>
    <p>This is a demo shop, so nothing will really be sent. You can follow the order's status all the same.</p>
    <Link to="/orders" className="btn">
      See your orders
    </Link>
  </div>
);

export default OrderSuccess;
