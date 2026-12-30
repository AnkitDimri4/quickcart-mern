import React, { useRef } from "react";
import { useSway } from "../../utils/useSway";
import MetaData from "./MetaData";
import "../../styles/forms.css";
import "./Place.css";

// A picture of a place, or one loose part of it. All of them are equally large, so they fit on each other by themselves.
export const Shot = ({ name, className }) => (
  <img
    className={className}
    src={`/shop/forms/${name}.webp`}
    srcSet={`/shop/forms/${name}-small.webp 1200w, /shop/forms/${name}.webp 2400w`}
    sizes="100vw"
    alt=""
  />
);

// A small form on the wall of a real place. The page's title is a thing there: words on a lock, on a key's tag, on the
// sign at the door. `over` holds the parts that move or change.
const Place = ({ scene, title, tab = title, over, children }) => {
  const art = useRef(null);
  useSway(art, 1);

  return (
    <div className={`place at-${scene}`}>
      <MetaData title={`${tab} | QuickCart`} />
      <div className="placeArt" ref={art} aria-hidden="true">
        <div className="stage">
          <Shot name={scene} />
          {over}
        </div>
      </div>
      <div className="placeForm">
        <h1 className="srOnly">{title}</h1>
        {children}
      </div>
    </div>
  );
};

export default Place;
