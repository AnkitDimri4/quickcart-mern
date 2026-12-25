import React, { useEffect } from "react";
import MetaData from "./MetaData";
import Title from "./Title";
import "./WallNotice.css";

// A sign on the shop's outside wall: an empty basket, a missing page, an order placed. `look` is the kind of sign.
const WallNotice = ({ page, title, look, children }) => {
  // The header turns white while the wall runs behind it
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-night", "");
    return () => root.removeAttribute("data-night");
  }, []);

  return (
    <section className="wallNotice">
      <MetaData title={`${page} | QuickCart`} />
      <img src="/shop/street/front0.webp" alt="" />
      <div className="wrap">
        <Title look={look}>{title}</Title>
        {children}
      </div>
    </section>
  );
};

export default WallNotice;
