import React, { useEffect } from "react";
import MetaData from "./MetaData";
import "./WallNotice.css";

// Big words painted on the shop's outside wall: an empty basket, a missing page, an order placed
const WallNotice = ({ page, title, picture = "front0", children }) => {
  // The header turns white while the wall runs behind it
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-night", "");
    return () => root.removeAttribute("data-night");
  }, []);

  return (
    <section className="wallNotice">
      <MetaData title={`${page} | QuickCart`} />
      <img src={`/shop/street/${picture}.webp`} alt="" />
      <div className="wrap">
        <h1>{title}</h1>
        {children}
      </div>
    </section>
  );
};

export default WallNotice;
