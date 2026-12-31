import React from "react";
import smoothly from "../../utils/smoothly";

// What can be done with the one that's chosen in a list, which stands at place `at` of `many`
const MoveButtons = ({ at, many, onMove, onAway, children }) => (
  <>
    <button type="button" disabled={!at} onClick={() => smoothly(() => onMove(0))}>
      Make it the first
    </button>
    <button type="button" disabled={!at} onClick={() => smoothly(() => onMove(at - 1))}>
      Earlier
    </button>
    <button type="button" disabled={at === many - 1} onClick={() => smoothly(() => onMove(at + 1))}>
      Later
    </button>
    <button type="button" onClick={() => smoothly(onAway)}>
      {children}
    </button>
  </>
);

export default MoveButtons;
