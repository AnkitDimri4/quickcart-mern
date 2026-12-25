import React from "react";
import { Link, useParams } from "react-router-dom";
import useFetch from "../../utils/useFetch";
import MetaData from "../layout/MetaData";
import Loader from "../layout/Loader/Loader";
import NotFound from "../layout/Not Found/NotFound";
import ProductCard from "../Home/ProductCard";
import ShopError from "../Home/ShopError";
import Cover from "./Cover";
import "./Collections.css";

const CollectionPage = () => {
  const { slug } = useParams();
  const { data, error, status, retry } = useFetch(`/api/v1/collections/${encodeURIComponent(slug)}`);
  const { data: all } = useFetch("/api/v1/collections");

  if (status === 404) return <NotFound />;
  if (error) {
    return (
      <div className="wrap homeSection">
        <ShopError onRetry={retry} />
      </div>
    );
  }
  if (!data) return <Loader />;

  const { name, line, story, accent, products } = data.collection;
  const list = all?.collections || [];
  const next = list.length > 1 && list[(list.findIndex((item) => item.slug === slug) + 1) % list.length];

  return (
    <div style={{ "--accent": accent }}>
      <MetaData title={`${name} | QuickCart`} />
      <header className="collectionHero">
        <Cover pictures={products.slice(0, 4).map((product) => ({ ...product, image: product.images[0] }))} />
        <div className="wrap">
          <Link to="/collections" className="backLink">
            All collections
          </Link>
          <h1>{name}</h1>
        </div>
      </header>

      <div className="wrap collectionStory">
        <p>{line}</p>
        {story && <p>{story}</p>}
      </div>

      <div className="wrap products">
        {products.map((product, i) => (
          <ProductCard key={product._id} product={product} big={i === 0 && products.length > 4} />
        ))}
      </div>

      {next && (
        <Link to={`/collections/${next.slug}`} className="nextCollection" style={{ "--accent": next.accent }}>
          <span className="wrap">
            <small>Next collection</small>
            <strong>{next.name}</strong>
          </span>
        </Link>
      )}
    </div>
  );
};

export default CollectionPage;
