import React from "react";
import { Link } from "react-router-dom";
import MetaData from "../MetaData";
import "../BigNotice.css";

const NotFound = () => (
  <div className="bigNotice">
    <MetaData title="Page not found | QuickCart" />
    <span aria-hidden="true">404</span>
    <h1>There's nothing on this shelf.</h1>
    <p>The page may have moved, or the address has a typing mistake.</p>
    <Link to="/products" className="btn">
      Go to the shop
    </Link>
  </div>
);

export default NotFound;
