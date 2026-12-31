import React, { useEffect, useRef, useState } from "react";

// A number that reads easily, such as 1,34,900. It's plain while it's being typed. `problem` is what's wrong with it, and
// stops the form from being sent.
const NumberInput = ({ value, onChange, whole, problem = "", onBlur, ...rest }) => {
  const [typing, setTyping] = useState(false);
  const input = useRef(null);
  const text = typing || value === "" || Number.isNaN(Number(value)) ? value : Number(value).toLocaleString("en-IN", { maximumFractionDigits: 2 });

  useEffect(() => {
    if (typing) input.current.select();
  }, [typing]);
  useEffect(() => input.current.setCustomValidity(problem), [problem]);

  const read = (typed) => (whole ? typed.replace(/\D/g, "") : typed.replace(/[^\d.]/g, "").replace(/(\..*)\./g, "$1"));

  return (
    <input
      ref={input}
      type="text"
      inputMode={whole ? "numeric" : "decimal"}
      autoComplete="off"
      style={{ width: `${Math.max(1, (text || rest.placeholder || "").length)}ch` }}
      value={text}
      onChange={(e) => onChange(read(e.target.value))}
      onFocus={() => setTyping(true)}
      onBlur={(e) => {
        setTyping(false);
        onBlur?.(e);
      }}
      {...rest}
    />
  );
};

export default NumberInput;
