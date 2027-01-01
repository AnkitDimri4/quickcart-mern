import React, { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Link } from "react-router-dom";
import axios from "../../axiosIn";
import { getProduct } from "../../actions/productAction";
import useFetch from "../../utils/useFetch";
import MetaData from "../layout/MetaData";
import BackRoom from "./BackRoom";
import ColourRoom from "./ColourRoom";
import Kinds from "./Kinds";
import ProductCard from "./ProductCard";
import ProductGhosts from "./ProductGhosts";
import ShopError from "./ShopError";
import Street from "./Street";
import "./Home.css";

const SHOWN = 8;

const Home = () => {
  const dispatch = useDispatch();
  const [kinds, setKinds] = useState([]);
  const { data } = useFetch("/api/v1/collections");
  const { loading, error, products = [], filteredProductsCount } = useSelector((state) => state.products);

  useEffect(() => {
    dispatch(getProduct());
    // Without this list the page only misses its list of kinds
    axios
      .get("/api/v1/kinds")
      .then(({ data: answer }) => setKinds(answer.kinds))
      .catch(() => {});
  }, [dispatch]);

  const featured = products.filter((product) => product.featured);
  const shown = [...featured, ...products.filter((product) => !product.featured)].slice(0, SHOWN);

  return (
    <>
      <MetaData title="QuickCart" />
      <Street collections={data?.collections} total={filteredProductsCount} />

      <section className="wrap homeShelves">
        <div className="homeHead">
          <h2 className="pageTitle">Warm in here. Have a look around.</h2>
          {filteredProductsCount > SHOWN && (
            <p>
              <Link to="/products">See all {filteredProductsCount} things</Link>
            </p>
          )}
        </div>
        {error ? (
          <ShopError onRetry={() => dispatch(getProduct())} />
        ) : loading ? (
          <ProductGhosts count={4} />
        ) : shown.length > 0 ? (
          <div className="products">
            {shown.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        ) : (
          <div className="notice">
            <p>The shelves are empty right now. Please look again later.</p>
          </div>
        )}
      </section>

      <ColourRoom />
      <Kinds kinds={kinds} />
      <BackRoom />
    </>
  );
};

export default Home;
