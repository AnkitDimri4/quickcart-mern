import React from "react";
import { Link, useParams } from "react-router-dom";
import useFetch from "../../utils/useFetch";
import MetaData from "../layout/MetaData";
import Loader from "../layout/Loader/Loader";
import NotFound from "../layout/Not Found/NotFound";
import ProductCard from "../Home/ProductCard";
import NextDoor from "../Product/NextDoor";
import ShopError from "../Home/ShopError";
import WindowPicture, { nameFit, nameLook } from "./WindowPicture";
import "./Collections.css";

const CollectionPage = () => {
  const { slug } = useParams();
  const { data, error, status, retry } = useFetch(`/api/v1/collections/${encodeURIComponent(slug)}`);
  const { data: all } = useFetch("/api/v1/collections");

  if (status === 404) return <NotFound />;
  if (error) {
    return (
      <div className="wrap">
        <ShopError onRetry={retry} />
      </div>
    );
  }
  if (!data) return <Loader />;

  const { name, line, story, accent, products } = data.collection;
  const cover = products.map((product) => ({ ...product, image: product.images[0] }));
  const list = all?.collections || [];
  const next = list.length > 1 && list[(list.findIndex((item) => item.slug === slug) + 1) % list.length];

  return (
    <div className="collectionPage">
      <MetaData title={`${name} | QuickCart`} />
      <header className="collectionHero">
        <WindowPicture collection={{ slug, accent, cover }} />
        <h1 className={`wrap ${nameLook(slug, accent)}`} style={{ "--fit": nameFit(name) }}>
          {name}
        </h1>
      </header>

      <div className="wrap collectionStory">
        <p className="storyLine">{line}</p>
        <div>
          {story && <p>{story}</p>}
          <Link to="/collections" className="backLink">
            All the windows
          </Link>
        </div>
      </div>

      <div className="wrap products mosaic">
        {products.map((product) => (
          <ProductCard key={product._id} product={product} />
        ))}
        <NextDoor onlyHoles count={products.length} to="/collections" line="Walk back to" name="All the windows" />
      </div>

      {next && (
        <Link to={`/collections/${next.slug}`} className="windowList nextWindow">
          <WindowPicture collection={next} />
          <span className="wrap">
            <strong>{next.name}</strong>
            <span>The next window along</span>
          </span>
        </Link>
      )}
    </div>
  );
};

export default CollectionPage;
