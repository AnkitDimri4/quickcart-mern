import React from "react";
import { Link } from "react-router-dom";
import WallNotice from "../layout/WallNotice";

const OrderSuccess = () => (
  <WallNotice page="Order placed" title="Your order is in." picture="foot">
    <p>This is a demo shop, so nothing will really be sent. You can follow the order&rsquo;s status all the same.</p>
    <Link to="/orders" className="btn light">
      See your orders
    </Link>
  </WallNotice>
);

export default OrderSuccess;
