import React, { useRef } from "react";
import { ready } from "../../utils/productForm";

// Lines of a list, such as the highlights. The last one is always empty, for the next thing to type. Enter goes on to the
// next line, an emptied line goes away, and several lines pasted at once each get a line of their own.
const Rows = ({ rows, list, name, onChange, read, children }) => {
  const place = useRef(null);
  const { filled, make, most } = list;
  const put = (next) => onChange(ready(next, list));

  const onKeyDown = (e, i) => {
    if (e.key !== "Enter" || e.target.tagName !== "INPUT") return;
    e.preventDefault(); // or the whole form is sent
    place.current.children[i + 1]?.querySelector("input")?.focus();
  };

  const onPaste = (e, i) => {
    const lines = e.clipboardData.getData("text").split(/\r?\n/).map((line) => line.replace(/^[\s•*–-]+/, "").trim()).filter(Boolean);
    if (!read || lines.length < 2) return;
    e.preventDefault();
    const added = lines.map((line) => ({ ...make(), ...read(line) }));
    put([...rows.slice(0, i), ...(filled(rows[i]) ? [rows[i]] : []), ...added, ...rows.slice(i + 1).filter(filled)].slice(0, most));
  };

  return (
    <ol className="rows" ref={place}>
      {rows.map((row, i) => (
        <li
          key={row.id}
          onKeyDown={(e) => onKeyDown(e, i)}
          onPaste={(e) => onPaste(e, i)}
          onBlur={(e) => {
            const left = !e.currentTarget.contains(e.relatedTarget);
            if (left && !filled(row) && i < rows.length - 1) put(rows.filter((one) => one !== row));
          }}
        >
          {children(row, (change) => put(rows.map((one) => (one === row ? { ...one, ...change } : one))))}
          {filled(row) && (
            <button type="button" className="rowsGone" aria-label={`Remove ${name} ${i + 1}`} onClick={() => put(rows.filter((one) => one !== row))}>
              ×
            </button>
          )}
        </li>
      ))}
    </ol>
  );
};

export default Rows;
