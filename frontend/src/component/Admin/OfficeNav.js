import React, { useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import LookNote from "./LookNote";
import "./Office.css";

// Where a link leads, what its pages' addresses start with, and its name
const ROOMS = [
  ["/admin/dashboard", "/admin/dash", "Dashboard"],
  ["/admin/orders", "/admin/order", "Orders"],
  ["/admin/products", "/admin/product", "Products"],
  ["/admin/collections", "/admin/collection", "Collections"],
  ["/admin/reviews", "/admin/review", "Reviews"],
  ["/admin/users", "/admin/user", "People"],
];

// The way through the back office, under the shop's own header
const OfficeNav = () => {
  const { pathname } = useLocation();
  const row = useRef(null);

  // On a phone the row is wider than the screen
  useEffect(() => {
    const here = row.current.querySelector("[aria-current]");
    if (here) row.current.scrollLeft = here.offsetLeft - (row.current.clientWidth - here.offsetWidth) / 2;
  }, [pathname]);

  return (
    <>
      <nav className="officeNav" aria-label="Back office" ref={row}>
        <div className="wrap">
          {ROOMS.map(([to, start, name]) => (
            <Link key={to} to={to} aria-current={pathname.startsWith(start) ? "page" : undefined}>
              {name}
            </Link>
          ))}
        </div>
      </nav>
      <LookNote />
    </>
  );
};

export default OfficeNav;
