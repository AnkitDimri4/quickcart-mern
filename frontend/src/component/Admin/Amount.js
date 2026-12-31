import React, { useEffect, useRef, useState } from "react";
import NumberInput from "./NumberInput";

const PAUSE = 700; // after the last press of + or -

// A number that's changed right where it stands. It's saved when you press Enter or go on to something else, and Escape
// takes it back. With `steps` there's a - and a + next to it.
const Amount = ({ value, label, steps, whole, max, onSave }) => {
  const [text, setText] = useState(String(value));
  const [busy, setBusy] = useState(false);
  const waiting = useRef(null); // what still has to be saved after the pause

  useEffect(() => setText(String(value)), [value]);

  const save = async (next) => {
    clearTimeout(waiting.current?.timer);
    waiting.current = null;
    const number = Number(next);
    if (!next.trim() || !(number >= 0 && number <= max) || (whole && !Number.isInteger(number))) return setText(String(value));
    if (number === value) return undefined;
    setBusy(true);
    const saved = await onSave(number);
    setBusy(false);
    if (!saved) setText(String(value));
    return undefined;
  };

  const move = (by) => {
    const next = String(Math.min(max, Math.max(0, (Number(text) || 0) + by)));
    setText(next);
    clearTimeout(waiting.current?.timer);
    waiting.current = { timer: setTimeout(() => save(next), PAUSE), now: () => onSave(Number(next)) };
  };

  // Leaving the page doesn't lose the last press
  useEffect(
    () => () => {
      clearTimeout(waiting.current?.timer);
      waiting.current?.now();
    },
    []
  );

  const keys = (e) => {
    if (e.key === "Enter") e.target.blur(); // which saves it
    if (e.key === "Escape") setText(String(value));
  };

  return (
    <span className="amount" aria-busy={busy}>
      {steps && (
        <button type="button" aria-label={`One less: ${label}`} disabled={busy || Number(text) <= 0} onClick={() => move(-1)}>
          −
        </button>
      )}
      <NumberInput
        whole={whole}
        aria-label={label}
        value={text}
        readOnly={busy}
        onChange={setText}
        onBlur={(e) => !e.currentTarget.parentNode.contains(e.relatedTarget) && save(text)}
        onKeyDown={keys}
      />
      {steps && (
        <button type="button" aria-label={`One more: ${label}`} disabled={busy || Number(text) >= max} onClick={() => move(1)}>
          +
        </button>
      )}
    </span>
  );
};

export default Amount;
