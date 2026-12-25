import React, { useEffect, useRef } from "react";
import { Mark } from "../layout/Logo";
import Photo from "./Photo";
import "./KindTabs.css";

// Every kind of thing in the shop: a small photo with its name on the shelf below it.
// `kinds` is a list of { value, label, photo }.
const KindTabs = ({ kinds, chosen, onChoose }) => {
  const rail = useRef(null);
  const count = kinds.length;

  // On a narrow screen the chosen one is rolled into the middle
  useEffect(() => {
    const on = rail.current.querySelector('[aria-pressed="true"]');
    if (on) rail.current.scrollLeft = on.offsetLeft - (rail.current.clientWidth - on.offsetWidth) / 2;
  }, [chosen, count]);

  const tab = (value, label, picture) => (
    <button key={value} type="button" aria-pressed={chosen === value} onClick={() => onChoose(value)}>
      <span className={value ? "kindShot" : "kindShot all"}>{picture}</span>
      <span className="kindName">{label}</span>
    </button>
  );

  return (
    <div className="kindTabs" role="group" aria-label="Kind of product" ref={rail}>
      {tab("", "Everything", <Mark />)}
      {kinds.map(({ value, label, photo }) => tab(value, label, <Photo small src={photo} width="200" height="250" />))}
    </div>
  );
};

export default KindTabs;
