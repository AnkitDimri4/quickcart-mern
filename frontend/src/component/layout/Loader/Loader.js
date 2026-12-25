import React, { useEffect, useState } from "react";
import "./Loader.css";

const Loader = () => {
  const [slow, setSlow] = useState(false);

  // The free server sleeps when nobody visits, and takes a while to start again
  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), 4000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="loading" role="status">
      <span className="priceTag" aria-hidden="true">
        One moment
      </span>
      <p>{slow ? "Waking up the shop. This can take up to a minute." : "Loading"}</p>
    </div>
  );
};

export default Loader;
