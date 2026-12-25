import React from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import MetaData from "../layout/MetaData";
import WallNotice from "../layout/WallNotice";
import ProductCard from "../Home/ProductCard";
import "../Product/Products.css";

const Saved = () => {
  const { products } = useSelector((state) => state.saved);

  if (products.length === 0) {
    return (
      <WallNotice page="Saved" title="Nothing saved yet.">
        <p>Press the heart on anything you like, and it will be here on every device you sign in with.</p>
        <Link to="/products" className="btn light">
          Go to the shop
        </Link>
      </WallNotice>
    );
  }

  return (
    <div className="wrap shopPage">
      <MetaData title="Saved | QuickCart" />
      <div className="shopHead savedHead">
        <h1 className="shopTitle">Saved</h1>
        <p>
          {products.length} thing{products.length === 1 ? "" : "s"}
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
