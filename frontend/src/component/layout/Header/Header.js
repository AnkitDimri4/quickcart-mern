import React, { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import SearchIcon from "@mui/icons-material/Search";
import ShoppingBagOutlinedIcon from "@mui/icons-material/ShoppingBagOutlined";
import MenuIcon from "@mui/icons-material/Menu";
import CloseIcon from "@mui/icons-material/Close";
import UserOptions from "./UserOptions";
import "./Header.css";

const Header = () => {
  const { isAuthenticated, user } = useSelector((state) => state.user);
  const { cartItems } = useSelector((state) => state.cart);
  const [open, setOpen] = useState(false);
  const [keyword, setKeyword] = useState("");
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const count = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  useEffect(() => setOpen(false), [pathname]);

  const search = (e) => {
    e.preventDefault();
    const text = keyword.trim();
    navigate(text ? `/products/${encodeURIComponent(text)}` : "/products");
    setOpen(false);
  };

  return (
    <header className="siteHeader">
      <div className="wrap headerRow">
        <Link to="/" className="wordmark" aria-label="QuickCart, home">
          Quick<span>Cart</span>
        </Link>

        <nav id="siteNav" className={open ? "siteNav open" : "siteNav"} aria-label="Main">
          <NavLink to="/products">Shop</NavLink>
          <NavLink to="/collections">Collections</NavLink>
          <NavLink to="/about">About</NavLink>
          <NavLink to="/contact">Contact</NavLink>
          <form className="headerSearch" role="search" onSubmit={search}>
            <SearchIcon fontSize="small" />
            <input
              type="search"
              placeholder="Search products"
              aria-label="Search products"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
            />
          </form>
        </nav>

        <div className="headerActions">
          <Link to="/cart" className="iconBtn" aria-label={`Cart, ${count} item${count === 1 ? "" : "s"}`}>
            <ShoppingBagOutlinedIcon />
            {count > 0 && <span className="cartCount">{count}</span>}
          </Link>
          {isAuthenticated ? (
            <UserOptions user={user} />
          ) : (
            <Link to="/login" className="signIn">
              Sign in
            </Link>
          )}
          <button
            type="button"
            className="iconBtn menuBtn"
            aria-label={open ? "Close the menu" : "Open the menu"}
            aria-expanded={open}
            aria-controls="siteNav"
            onClick={() => setOpen(!open)}
          >
            {open ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
