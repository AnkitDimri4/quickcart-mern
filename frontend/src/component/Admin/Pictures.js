import React, { useState } from "react";
import smoothly from "../../utils/smoothly";

// All pictures of a product in their order. They can be dragged with a mouse. On a phone or with the keyboard, choose one
// and use the buttons.
const Pictures = ({ pictures, onChange, onFiles }) => {
  const [held, setHeld] = useState(null);
  const [chosenId, setChosen] = useState(null);
  const at = pictures.findIndex(({ id }) => id === chosenId);

  const move = (id, to) => {
    const rest = pictures.filter((one) => one.id !== id);
    rest.splice(to, 0, pictures.find((one) => one.id === id));
    onChange(rest);
  };

  return (
    <div className="strip">
      <ol>
        {pictures.map(({ id, src }, i) => (
          <li key={id} className={held === id ? "held" : undefined} style={{ viewTransitionName: `picture-${id}` }}>
            <button
              type="button"
              draggable
              aria-pressed={id === chosenId}
              aria-label={`Picture ${i + 1}`}
              onClick={() => setChosen(id === chosenId ? null : id)}
              onDragStart={(e) => {
                e.dataTransfer.effectAllowed = "move";
                e.dataTransfer.setData("text/plain", String(id));
                setHeld(id);
              }}
              onDragEnter={() => held && held !== id && move(held, i)}
              onDragOver={(e) => held && e.preventDefault()}
              onDragEnd={() => setHeld(null)}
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
            <button type="button" disabled={!at} onClick={() => smoothly(() => move(chosenId, 0))}>
              Make it the first
            </button>
            <button type="button" disabled={!at} onClick={() => smoothly(() => move(chosenId, at - 1))}>
              Earlier
            </button>
            <button type="button" disabled={at === pictures.length - 1} onClick={() => smoothly(() => move(chosenId, at + 1))}>
              Later
            </button>
            <button type="button" onClick={() => smoothly(() => onChange(pictures.filter(({ id }) => id !== chosenId)))}>
              Take it away
            </button>
          </>
        )}
      </p>
    </div>
  );
};

export default Pictures;
