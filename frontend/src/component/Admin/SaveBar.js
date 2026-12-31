import React from "react";

const andList = new Intl.ListFormat("en", { type: "conjunction" });

// Comes up at the lower edge when something isn't saved yet, and says what's still needed for that
const SaveBar = ({ needed, busy, undo, onUndo, save, children }) => (
  <div className="saveBar">
    <div className="wrap">
      <p role="status" className={needed.length ? "long" : undefined}>
        {needed.length ? `Still needed: ${andList.format(needed)}.` : "Not saved yet."}
      </p>
      <button type="button" className="plain" onClick={onUndo}>
        {undo}
      </button>
      {children}
      <button type="submit" className="btn light" disabled={busy}>
        {busy ? "Saving…" : save}
      </button>
    </div>
  </div>
);

export default SaveBar;
