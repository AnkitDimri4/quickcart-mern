import React, { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import SearchIcon from "@mui/icons-material/Search";
import MenuIcon from "@mui/icons-material/Menu";
import CloseIcon from "@mui/icons-material/Close";
import CartIcon from "../CartIcon";
import Logo from "../Logo";
import Finds from "../Finds";
import UserOptions from "./UserOptions";
import useFinder from "../../../utils/useFinder";
import "./Header.css";

const Header = () => {
  const { isAuthenticated, user } = useSelector((state) => state.user);
  const { cartItems } = useSelector((state) => state.cart);
  const [open, setOpen] = useState(false);
  const [keyword, setKeyword] = useState("");
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const finder = useFinder(keyword, () => setOpen(false));
  const count = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return undefined;
    const close = ({ key }) => key === "Escape" && setOpen(false);
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open]);

  const search = (e) => {
    e.preventDefault();
    navigate(finder.all);
    finder.leave();
  };

  return (
    <header className="siteHeader">
      <div className="wrap headerRow">
        <Link to="/" className="wordmark" aria-label="QuickCart, home">
          <Logo />
        </Link>

        <nav id="siteNav" className={open ? "siteNav open" : "siteNav"}
          aria-label="Main"
          onClick={(e) => e.target.closest("a") && setOpen(false)} // also when it leads to the page you're on
        >
          <NavLink to="/products">Shop</NavLink>
          <NavLink to="/collections">Collections</NavLink>
          <NavLink to="/about">About</NavLink>
          <div className="searchBox" {...finder.around}>
            <form className="headerSearch" role="search" onSubmit={search}>
              <SearchIcon fontSize="small" />
              <input
                type="search"
                placeholder="Search"
                aria-label="Search products"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                {...finder.field}
              />
            </form>
            {finder.open && <Finds {...finder.finds} />}
          </div>
        </nav>

        <div className="headerActions">
          <Link to="/cart" className="iconBtn" aria-label={`Cart, ${count} item${count === 1 ? "" : "s"}`}>
            <CartIcon count={count} />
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
