import React, { useRef } from "react";
import { Link } from "react-router-dom";
import { useSway } from "../../utils/useSway";
import Photo from "../Product/Photo";
import "./Rail.css";

// Paper tags on a steel rail
const Rail = ({ label, tags }) => {
  const rail = useRef(null);
  useSway(rail, tags.length);

  return (
    <nav className="wrap rail" aria-label={label} ref={rail}>
      {tags.map(({ name, text, to, photo, mark }) => (
        <div className="hang" key={to}>
          <Link to={to} className="hangTag" data-sway>
            <i className="tagShade" />
            <span className="tagCard">
              <span className="tagShot">
                <Photo src={photo} width="960" height="1200" />
                {mark && <b className="priceTag">{mark}</b>}
              </span>
              <span className="tagName">
                <strong>{name}</strong>
                <span>{text}</span>
              </span>
            </span>
          </Link>
        </div>
      ))}
    </nav>
  );
};

export default Rail;
