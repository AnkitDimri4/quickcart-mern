import React from "react";
import { Link } from "react-router-dom";
import Cover from "./Cover";
import "./Collections.css";

const CollectionPanel = ({ collection: { slug, name, line, accent, count, cover }, index = 0 }) => (
  <Link to={`/collections/${slug}`} className="collectionPanel" style={{ "--accent": accent, "--i": index }}>
    <Cover pictures={cover} />
    <div className="collectionWords">
      <h3>{name}</h3>
      <p>{line}</p>
    </div>
    <span className="collectionCount">{count} things</span>
  </Link>
);

export default CollectionPanel;
