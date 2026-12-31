import React from "react";
import useOrder from "../../utils/useOrder";
import MoveButtons from "./MoveButtons";

// All pictures of a product in their order. They can be dragged with a mouse. On a phone or with the keyboard, choose one
// and use the buttons.
const Pictures = ({ pictures, onChange, onFiles }) => {
  const { held, chosen, at, choose, move, drag } = useOrder(
    pictures.map(({ id }) => id),
    (ids) => onChange(ids.map((id) => pictures.find((one) => one.id === id)))
  );

  return (
    <div className="strip">
      <ol>
        {pictures.map(({ id, src }, i) => (
          <li key={id} className={held === id ? "held" : undefined} style={{ viewTransitionName: `picture-${id}` }}>
            <button
              type="button"
              aria-pressed={id === chosen}
              aria-label={`Picture ${i + 1}`}
              onClick={() => choose(id)}
              {...drag(id)}
            >
              <img src={src} alt="" draggable="false" />
              <b>{i + 1}</b>
            </button>
          </li>
        ))}
        <li>
          <label className="stripAdd">
            <span>
              <b>+</b> Add pictures
            </span>
            <input
              type="file"
              className="srOnly"
              accept="image/*"
              multiple
              onChange={({ target }) => {
                onFiles([...target.files]);
                target.value = "";
              }}
            />
          </label>
        </li>
      </ol>
      <p role="status">
        {at < 0 ? (
          pictures.length > 1 && "Drag them into order, or choose one to move it. The first one is on the shop's card."
        ) : (
          <>
            <b>
              Picture {at + 1} of {pictures.length}
            </b>
            <MoveButtons
              at={at}
              many={pictures.length}
              onMove={(to) => move(chosen, to)}
              onAway={() => onChange(pictures.filter(({ id }) => id !== chosen))}
            >
              Take it away
            </MoveButtons>
          </>
        )}
      </p>
    </div>
  );
};

export default Pictures;
