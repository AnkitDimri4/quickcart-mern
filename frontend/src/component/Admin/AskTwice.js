import React, { useEffect, useState } from "react";

// A button for something that can't be undone. The first press asks, the second one within four seconds does it.
const AskTwice = ({ question, onYes, busy, className = "btn", children }) => {
  const [asked, setAsked] = useState(false);

  useEffect(() => {
    if (!asked) return undefined;
    const forget = setTimeout(() => setAsked(false), 4000);
    return () => clearTimeout(forget);
  }, [asked]);

  const press = () => {
    setAsked(!asked);
    if (asked) onYes();
  };

  return (
    <button type="button" className={asked ? `${className} asked` : className} disabled={busy} onClick={press} onBlur={() => setAsked(false)}>
      <span aria-live="polite">{asked ? question : children}</span>
    </button>
  );
};

export default AskTwice;
