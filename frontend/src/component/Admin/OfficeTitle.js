import React from "react";

// A page's title as a picture, in one shape for wide windows and one for phones. `sizes` are theirs, wide and high.
const OfficeTitle = ({ picture, sizes: [wide, phone], children }) => (
  <h1 className="officeTitle">
    <picture>
      <source media="(max-width: 700px)" srcSet={`/shop/office/${picture}-phone.webp`} width={phone[0]} height={phone[1]} />
      <img src={`/shop/office/${picture}.webp`} width={wide[0]} height={wide[1]} alt={children} />
    </picture>
  </h1>
);

export default OfficeTitle;
