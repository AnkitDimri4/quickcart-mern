import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { CATEGORIES } from "../../../utils/catalog";
import "./Footer.css";

const clock = new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });

const Footer = () => {
  const foot = useRef(null);
  const [time, setTime] = useState(() => clock.format(new Date()));

  useEffect(() => {
    const timer = setInterval(() => setTime(clock.format(new Date())), 20000);
    return () => clearInterval(timer);
  }, []);

  // When the lit sign reaches the top of the screen, the header makes room for it (Header.css)
  useEffect(() => {
    const root = document.documentElement;
    const arrival = new IntersectionObserver(
      (seen) => root.toggleAttribute("data-end", seen[seen.length - 1].isIntersecting),
      { rootMargin: "0px 0px -92% 0px" },
    );
    arrival.observe(foot.current);
    return () => {
      arrival.disconnect();
      root.removeAttribute("data-end");
    };
  }, []);

  return (
    <footer className="siteFooter" ref={foot}>
      <img
        className="footStreet"
        src="/shop/street/foot.webp"
        alt="The QuickCart shop at night, with its sign and five windows lit"
        width="2400"
        height="1200"
        loading="lazy"
      />
      <div className="wrap footRow">
        <div className="footNote">
          <h2>It&rsquo;s {time} in Dehradun. The lights stay on.</h2>
          <p>
            QuickCart is a demo shop built by{" "}
            <a href="https://portfolio-nine-orcin-33.vercel.app/" target="_blank" rel="noreferrer">
              Ankit Dimri
            </a>
            . Nothing is really sold or shipped.
          </p>
        </div>
        <nav aria-label="Categories" className="footKinds">
          {CATEGORIES.map(({ value, label }) => (
            <Link key={value} to={`/products?category=${value}`}>
              {label}
            </Link>
          ))}
        </nav>
        <nav aria-label="More">
          <Link to="/collections">Collections</Link>
          <Link to="/about">About</Link>
          <Link to="/contact">Contact</Link>
          <Link to="/look-around">The back office</Link>
          <a href="https://github.com/AnkitDimri4/quickcart-mern" target="_blank" rel="noreferrer">
            Code on GitHub
          </a>
          <a href="https://linkedin.com/in/ankit-dimri-a6ab98263" target="_blank" rel="noreferrer">
            LinkedIn
          </a>
        </nav>
      </div>
    </footer>
  );
};

export default Footer;
