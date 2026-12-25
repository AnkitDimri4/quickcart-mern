import React from "react";

// The trolley of the logo. The number of things in it rides in the basket.
const CartIcon = ({ count }) => (
  <svg key={count} className={count ? "cartIcon full" : "cartIcon"} viewBox="0 0 40 34" aria-hidden="true">
    <path className="cartLine" d="M1.6 3H5.4Q7.6 3 8.2 5.1L13 25.4Q13.5 27.5 15.6 27.5H35.4" />
    <path
      className="cartLoad"
      d="M12.2 4.4H36.2Q39 4.4 38.3 7.1L35.1 20.6Q34.5 23 32 23H16.4Q14 23 13.4 20.6L10.1 7.1Q9.4 4.4 12.2 4.4Z"
    />
    {count > 0 && (
      <text x="24.4" y="18.3">
        {count}
      </text>
    )}
    <circle cx="18" cy="31" r="2.6" />
    <circle cx="32.6" cy="31" r="2.6" />
  </svg>
);

export default CartIcon;
