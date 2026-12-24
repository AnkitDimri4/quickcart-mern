import React, { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Link } from "react-router-dom";
import { getProduct } from "../../actions/productAction";
import { CATEGORIES } from "../../utils/catalog";
import MetaData from "../layout/MetaData";
import ProductPicture from "../Product/ProductPicture";
import ProductCard from "./ProductCard";
import ProductGhosts from "./ProductGhosts";
import ShopError from "./ShopError";
import Stage from "./Stage";
import "./Home.css";

const Home = () => {
  const dispatch = useDispatch();
  const { loading, error, products = [], filteredProductsCount } = useSelector((state) => state.products);

  useEffect(() => {
    dispatch(getProduct());
  }, [dispatch]);

  const withPicture = products.filter((product) => product.images?.length);
  const featured = withPicture.filter((product) => product.featured);
  const onStage = (featured.length > 1 ? featured : withPicture).slice(0, 5);

  return (
    <>
      <MetaData title="QuickCart" />

      {!loading && onStage.length > 0 ? (
        <Stage products={onStage} />
      ) : (
        <section className="heroPlain">
          <div className="wrap heroText">
            <h1>Good things, fast.</h1>
            <p>Laptops, phones, cameras, shoes and clothes in one small shop.</p>
          </div>
        </section>
      )}

      <section className="wrap homeSection">
        <h2 className="pageTitle">Shop by kind</h2>
        <div className="kinds">
          {CATEGORIES.map(({ value, label }) => {
            const example = withPicture.find((product) => product.category === value);
            return (
              <Link key={value} to={`/products?category=${value}`} className="kind">
                {example && <ProductPicture product={example} />}
                <span>{label}</span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="wrap homeSection">
        <div className="homeHead">
          <h2 className="pageTitle">On the shelves</h2>
          {filteredProductsCount > 5 && <Link to="/products">See all {filteredProductsCount}</Link>}
        </div>
        {error ? (
          <ShopError onRetry={() => dispatch(getProduct())} />
        ) : loading ? (
          <ProductGhosts count={4} />
        ) : products.length > 0 ? (
          <div className="products">
            {products.slice(0, 5).map((product, i) => (
              <ProductCard key={product._id} product={product} big={i === 0} />
            ))}
          </div>
        ) : (
          <div className="notice">
            <p>The shelves are empty right now. Please look again later.</p>
          </div>
        )}
      </section>
    </>
  );
};

export default Home;
