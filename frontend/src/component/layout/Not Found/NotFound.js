import React from "react";
import { Link } from "react-router-dom";
import WallNotice from "../WallNotice";

const NotFound = () => (
  <WallNotice page="Page not found" title="Nothing in this window." look="lit">
    <p>The page may have moved, or the address has a typing mistake.</p>
    <Link to="/" className="btn light">
      Back to the street
    </Link>
  </WallNotice>
);

export default NotFound;
