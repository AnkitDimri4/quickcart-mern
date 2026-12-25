import React, { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Link } from "react-router-dom";
import axios from "../../axiosIn";
import { getProduct } from "../../actions/productAction";
import { CATEGORIES, categoryLabel } from "../../utils/catalog";
import useFetch from "../../utils/useFetch";
import MetaData from "../layout/MetaData";
import ProductPicture from "../Product/ProductPicture";
import CollectionPanel from "../Collection/CollectionPanel";
import ColourRoom from "./ColourRoom";
import ProductCard from "./ProductCard";
import ProductGhosts from "./ProductGhosts";
import ShopError from "./ShopError";
import Stage from "./Stage";
import "./Home.css";

const Home = () => {
  const dispatch = useDispatch();
  const [kinds, setKinds] = useState(null);
  const { data: picked } = useFetch("/api/v1/collections");
  const collections = (picked?.collections || []).slice(0, 4);
  const { loading, error, products = [], filteredProductsCount } = useSelector((state) => state.products);

  useEffect(() => {
    dispatch(getProduct());
    // Without this list the page still shows every kind, only with no pictures
    axios
      .get("/api/v1/kinds")
      .then(({ data }) => setKinds(data.kinds))
      .catch(() => {});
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
            <p>Cameras, watches, chairs, shoes and clothes in one small shop.</p>
          </div>
        </section>
      )}

      {collections.length > 0 && (
        <section className="wrap homeSection">
          <div className="homeHead">
            <h2 className="pageTitle">Things that belong together</h2>
            <Link to="/collections">All collections</Link>
          </div>
          <div className="collectionStack">
            {collections.map((collection, i) => (
              <CollectionPanel key={collection._id} collection={collection} index={i} />
            ))}
          </div>
        </section>
      )}

      <ColourRoom />

      <section className="wrap homeSection">
        <h2 className="pageTitle">Shop by kind</h2>
        <div className="kinds">
          {(kinds || CATEGORIES.map(({ value }) => ({ category: value }))).map(({ category, count, example }) => (
            <Link key={category} to={`/products?category=${category}`} className="kind">
              <ProductPicture product={{ ...example, category }} />
              <span>
                {categoryLabel(category)}
                {count > 0 && <small>{count}</small>}
              </span>
            </Link>
          ))}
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
