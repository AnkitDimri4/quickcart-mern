import React from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import MetaData from "../layout/MetaData";
import ProductCard from "../Home/ProductCard";
import "../layout/BigNotice.css";
import "../Product/Products.css";

const Saved = () => {
  const { products } = useSelector((state) => state.saved);

  if (products.length === 0) {
    return (
      <div className="bigNotice">
        <MetaData title="Saved | QuickCart" />
        <span aria-hidden="true">Later</span>
        <h1>Nothing saved yet.</h1>
        <p>Press the heart on anything you like, and it will be here on every device you sign in with.</p>
        <Link to="/products" className="btn">
          Go to the shop
        </Link>
      </div>
    );
  }

  return (
    <div className="wrap shopPage">
      <MetaData title="Saved | QuickCart" />
      <div className="shopHead savedHead">
        <h1 className="shopTitle">Saved</h1>
        <p>
          {products.length} product{products.length === 1 ? "" : "s"}
        </p>
      </div>
      <div className="products">
        {products.map((product) => (
          <ProductCard key={product._id} product={product} />
        ))}
      </div>
    </div>
  );
};

export default Saved;
