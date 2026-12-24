import React from "react";
import { Link } from "react-router-dom";
import { CATEGORIES } from "../../../utils/catalog";
import "./Footer.css";

const Footer = () => (
  <footer className="siteFooter">
    <div className="wrap footerRow">
      <div className="footerAbout">
        <p>
          A demo shop built by{" "}
          <a href="https://portfolio-nine-orcin-33.vercel.app/" target="_blank" rel="noreferrer">
            Ankit Dimri
          </a>
          . The brands are made up, and nothing is really sold or shipped.
        </p>
      </div>
      <nav aria-label="Categories">
        <h2>Shop</h2>
        {CATEGORIES.map(({ value, label }) => (
          <Link key={value} to={`/products?category=${value}`}>
            {label}
          </Link>
        ))}
      </nav>
      <nav aria-label="More">
        <h2>More</h2>
        <Link to="/about">About</Link>
        <Link to="/contact">Contact</Link>
        <a href="https://github.com/AnkitDimri4/quickcart-mern" target="_blank" rel="noreferrer">
          Code on GitHub
        </a>
        <a href="https://linkedin.com/in/ankit-dimri-a6ab98263" target="_blank" rel="noreferrer">
          LinkedIn
        </a>
      </nav>
    </div>
    <svg className="footerMark" viewBox="0 0 1000 178" role="img" aria-label="QuickCart">
      <text x="500" y="150" textAnchor="middle" textLength="984" lengthAdjust="spacingAndGlyphs">
        QuickCart
      </text>
    </svg>
  </footer>
);

export default Footer;
