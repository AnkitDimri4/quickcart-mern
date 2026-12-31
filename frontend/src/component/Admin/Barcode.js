import React from "react";

// Code 39: a letter is five bars with four gaps between them, and three of the nine are wide (1).
// An order number only has these letters. The star marks both ends.
const LETTERS = {
  0: "000110100", 1: "100100001", 2: "001100001", 3: "101100000", 4: "000110001", 5: "100110000",
  6: "001110000", 7: "000100101", 8: "100100100", 9: "001100100", A: "100001001", B: "001001001",
  C: "101001000", D: "000011001", E: "100011000", F: "001011000", "*": "010010100",
};

// The number as bars that any scanner, also a phone's camera, can read
const Barcode = ({ number }) => {
  // Bars and gaps take turns, and there's a narrow gap between two letters
  const widths = [...`*${number}*`].flatMap((letter) => [...`${LETTERS[letter]}0`].map((wide) => (wide === "1" ? 3 : 1)));
  let x = 0;
  let bars = "";
  for (let i = 0; i < widths.length; i++) {
    if (i % 2 === 0) bars += `M${x} 0h${widths[i]}v1h-${widths[i]}z`;
    x += widths[i];
  }

  return (
    <svg className="barcode" viewBox={`0 0 ${x - 1} 1`} preserveAspectRatio="none" aria-hidden="true">
      <path d={bars} />
    </svg>
  );
};

export default Barcode;
