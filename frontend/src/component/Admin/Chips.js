import React, { useState } from "react";

// Short words such as sizes: type one, then Enter or a comma. `suggest` are some to add with one press.
const Chips = ({ label, values, onChange, most, longest, suggest = [], small }) => {
  const [text, setText] = useState("");

  const add = (more) => {
    const words = more.map((word) => (small ? word.toLowerCase() : word).trim().slice(0, longest)).filter(Boolean);
    onChange([...new Set([...values, ...words])].slice(0, most));
    setText("");
  };

  const type = (typed) => (typed.includes(",") ? add(typed.split(",")) : setText(typed));

  const keys = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      if (text) add([text]);
    }
    if (e.key === "Backspace" && !text) onChange(values.slice(0, -1));
  };

  return (
    <div className="chips">
      <ul>
        {values.map((value) => (
          <li key={value}>
            {value}
            <button type="button" aria-label={`Remove ${value}`} onClick={() => onChange(values.filter((one) => one !== value))}>
              ×
            </button>
          </li>
        ))}
        {values.length < most && (
          <li className="chipsNext">
            <input
              type="text"
              aria-label={label}
              placeholder={values.length ? "One more" : label}
              maxLength={longest * 4}
              value={text}
              onChange={(e) => type(e.target.value)}
              onKeyDown={keys}
              onBlur={() => text && add([text])}
            />
          </li>
        )}
      </ul>
      {suggest.length > 0 && values.length < most && (
        <p className="chipsMore">
          {suggest.map(([words, more]) => (
            <button key={words} type="button" onClick={() => add(more)}>
              + {words}
            </button>
          ))}
        </p>
      )}
    </div>
  );
};

export default Chips;
