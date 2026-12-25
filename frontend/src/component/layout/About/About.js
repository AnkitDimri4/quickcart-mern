import React, { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import MetaData from "../MetaData";
import ApartWindow from "./ApartWindow";
import OpenShop from "./OpenShop";
import "./About.css";

const About = () => {
  const night = useRef(null);

  // The header is white while the night runs behind it
  useEffect(() => {
    const root = document.documentElement;
    const under = new IntersectionObserver(([e]) => root.toggleAttribute("data-night", e.isIntersecting), {
      rootMargin: "0px 0px -94%",
    });
    under.observe(night.current);
    return () => {
      under.disconnect();
      root.removeAttribute("data-night");
    };
  }, []);

  return (
    <div className="aboutPage">
      <MetaData title="About | QuickCart" />
      <div className="aboutNight" ref={night}>
        <OpenShop>
          <p>
            QuickCart is a working online store made with MongoDB, Express, React and Node.js. Everything runs, from the
            first search to the last order status. It's a demo, so nothing is really sold or sent.
          </p>
        </OpenShop>

        <figure className="aboutWindow">
          <ApartWindow />
          <figcaption className="wrap">
            <h2>Every window is a set of flat pictures.</h2>
            <p>
              They stand at their real depth behind the glass, so walking past makes them shift the way real things do.
              The browser does it with CSS alone, without a 3D library.
            </p>
          </figcaption>
        </figure>
      </div>

      <p className="wrap aboutCredits">
        About half of the product photos are by photographers on{" "}
        <a href="https://unsplash.com" target="_blank" rel="noreferrer">
          Unsplash
        </a>
        . The others, the street and the open house were made for this shop from 3D models. The running shoe is by
        Shopify, and the chronograph and the sunglasses are by Darmstadt Graphics Group, all{" "}
        <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">
          CC BY 4.0
        </a>
        . Most of the other models come from{" "}
        <a href="https://polyhaven.com" target="_blank" rel="noreferrer">
          Poly Haven
        </a>
        .{" "}
        <a href="/shop/CREDITS.md" target="_blank" rel="noreferrer">
          All credits
        </a>
      </p>

      <div className="wrap aboutMaker">
        <h2>Made by Ankit Dimri</h2>
        <div>
          <a href="https://portfolio-nine-orcin-33.vercel.app/" target="_blank" rel="noreferrer" className="btn">
            See more work
          </a>
          <a
            href="https://github.com/AnkitDimri4/quickcart-mern"
            target="_blank"
            rel="noreferrer"
            className="btn quiet"
          >
            Read the code
          </a>
          <Link to="/contact" className="btn quiet">
            Get in touch
          </Link>
        </div>
      </div>
    </div>
  );
};

export default About;
