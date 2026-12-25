import React from "react";
import useFetch from "../../utils/useFetch";
import MetaData from "../layout/MetaData";
import Loader from "../layout/Loader/Loader";
import ShopError from "../Home/ShopError";
import CollectionPanel from "./CollectionPanel";
import "../Product/Products.css";
import "./Collections.css";

const Collections = () => {
  const { data, error, retry } = useFetch("/api/v1/collections");

  return (
    <div className="wrap shopPage">
      <MetaData title="Collections | QuickCart" />
      <div className="shopHead">
        <h1 className="shopTitle">Collections</h1>
      </div>
      <p className="collectionsNote">Things that belong together, picked by hand.</p>
      {error ? (
        <ShopError onRetry={retry} />
      ) : !data ? (
        <Loader />
      ) : data.collections.length > 0 ? (
        <div className="collectionList">
          {data.collections.map((collection) => (
            <CollectionPanel key={collection._id} collection={collection} />
          ))}
        </div>
      ) : (
        <div className="notice panel">
          <h2>No collections yet</h2>
          <p>The first one is being put together. Everything in the shop is a click away.</p>
        </div>
      )}
    </div>
  );
};

export default Collections;
