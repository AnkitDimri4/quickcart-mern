import React from "react";
import { Link } from "react-router-dom";
import useFetch from "../../utils/useFetch";
import MetaData from "../layout/MetaData";
import Loader from "../layout/Loader/Loader";
import ShopError from "../Home/ShopError";
import WindowPicture from "./WindowPicture";
import Title from "../layout/Title";
import "../Product/Products.css";
import "./Collections.css";

const Collections = () => {
  const { data, error, retry } = useFetch("/api/v1/collections");

  return (
    <div className="windowsPage">
      <MetaData title="Collections | QuickCart" />
      <div className="fascia">
        <div className="wrap shopHead">
          <Title look="lit">In the windows</Title>
          <p>Things that belong together, picked by hand.</p>
        </div>
      </div>
      {error ? (
        <ShopError onRetry={retry} />
      ) : !data ? (
        <Loader />
      ) : data.collections.length > 0 ? (
        <div className="windowList">
          {data.collections.map((collection) => (
            <Link key={collection._id} to={`/collections/${collection.slug}`}>
              <WindowPicture collection={collection} />
              <span className="wrap">
                <strong>{collection.name}</strong>
                <span>{collection.line}</span>
                <span>{collection.count} things</span>
              </span>
            </Link>
          ))}
        </div>
      ) : (
        <div className="wrap notice panel">
          <h2>No collections yet</h2>
          <p>The first one is being put together. Everything in the shop is a click away.</p>
        </div>
      )}
    </div>
  );
};

export default Collections;
