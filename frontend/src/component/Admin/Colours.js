import React from "react";
import { toast } from "react-toastify";
import { CATEGORIES } from "../../utils/catalog";
import { edgeColour } from "../../utils/picture";

const EDGES = CATEGORIES.map(({ edge }) => edge);

// The shop's colours to choose from, one of your own, or the one behind the thing in a picture. `look` is what they come
// in: "rolls" of paper or "tins" of paint.
const Colours = ({ look, label, value, picture, onChange, children }) => {
  const own = value && !EDGES.includes(value);

  const fromPicture = async () => {
    const colour = await edgeColour(picture);
    if (colour) onChange(colour);
    else toast.info("There's no clear colour behind it. Choose one here.");
  };

  return (
    <div className={look}>
      <div role="group" aria-label={label}>
        {CATEGORIES.map(({ value: kind, label: name, edge }) => (
          <button
            key={kind}
            type="button"
            style={{ "--roll": edge }}
            aria-pressed={edge === value}
            aria-label={`The colour of ${name}`}
            onClick={() => onChange(edge)}
          />
        ))}
        <label className={own ? "own chosen" : "own"} style={{ "--roll": own ? value : "#e8e6e1" }}>
          <input type="color" aria-label="A colour of your own" value={value || "#e8e6e1"} onChange={(e) => onChange(e.target.value)} />
          {!own && <span>+</span>}
        </label>
      </div>
      {picture && (
        <button type="button" className="btn quiet" onClick={fromPicture}>
          {children}
        </button>
      )}
    </div>
  );
};

export default Colours;
