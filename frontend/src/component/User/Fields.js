import React, { useId, useState } from "react";
import { toast } from "react-toastify";
import { readPicture } from "../../utils/picture";
import { strength } from "../../utils/strength";

// One line of a form: what's asked, and large type on a line. `half` puts two next to each other. A password can be
// shown while it's typed, and `meter` says how good a new one is.
export const TextField = ({ label, half, type = "text", meter, value, onChange, ...rest }) => {
  const id = useId();
  const [shown, setShown] = useState(false);
  const [caps, setCaps] = useState(false);
  const secret = type === "password";
  const level = meter ? strength(value) : null;
  const note = caps ? "Caps Lock is on" : level?.word;

  return (
    <div className={half ? "field half" : "field"}>
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type={secret && shown ? "text" : type}
        required
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyUp={secret ? (e) => setCaps(e.getModifierState("CapsLock")) : undefined}
        aria-describedby={note ? `${id}note` : undefined}
        {...rest}
      />
      {secret && (
        <button type="button" className="fieldShow" aria-label={`${shown ? "Hide" : "Show"} the password`} onClick={() => setShown(!shown)}>
          {shown ? "Hide" : "Show"}
        </button>
      )}
      {/* The line shows where you are, or how good the password is */}
      <i className="fieldLine" style={level ? { "--fill": level.score ? level.score / 4 : value.length / 60 } : undefined} />
      {(meter || note) && (
        <small id={`${id}note`} role="status">
          {note}
        </small>
      )}
    </div>
  );
};

// A field with a list to choose from: options={[[value, words]]}
export const ChoiceField = ({ label, half, options, value, onChange, ...rest }) => {
  const id = useId();
  return (
    <div className={half ? "field half" : "field"}>
      <label htmlFor={id}>{label}</label>
      <select id={id} required value={value} onChange={(e) => onChange(e.target.value)} {...rest}>
        <option value="">Choose…</option>
        {options.map(([key, words]) => (
          <option key={key} value={key}>
            {words}
          </option>
        ))}
      </select>
      <i className="fieldLine" />
    </div>
  );
};

// The picture of an account, chosen or dropped here. `onPick` gets it small enough to send.
export const PhotoField = ({ photo, onPick }) => {
  const [over, setOver] = useState(false);

  const read = async (file) => {
    setOver(false);
    if (!file) return;
    try {
      onPick(await readPicture(file, 400));
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <label
      className={over ? "photoField over" : "photoField"}
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        read(e.dataTransfer.files[0]);
      }}
    >
      <img src={photo || "/Profile.png"} alt="" />
      <span>
        <strong>{photo ? "Choose another photo" : "Add a photo"}</strong>
        or drop one here
      </span>
      <input
        type="file"
        className="srOnly"
        aria-label="Photo"
        accept="image/*"
        onChange={({ target }) => {
          read(target.files[0]);
          target.value = "";
        }}
      />
    </label>
  );
};
