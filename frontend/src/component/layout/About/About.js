import React from "react";
import { Link } from "react-router-dom";
import MetaData from "../MetaData";
import ApartWindow from "./ApartWindow";
import Title from "../Title";
import "../../Product/Products.css";
import "./About.css";

const PARTS = [
  ["The shop", "Search, categories, price and rating filters, sorting, sizes, colours, collections, and products you can turn around."],
  ["The checkout", "A cart that remembers what you left in it, an address step, and card payment with Stripe."],
  ["Your account", "Orders and their status, saved products, reviews, a profile picture, and password reset by email."],
  ["The back office", "Admins add products and collections, move orders along, manage people and remove reviews."],
];

const About = () => (
  <div className="aboutPage">
    <MetaData title="About | QuickCart" />
    <div className="wrap aboutTop">
      <Title look="built">A whole shop, built from scratch.</Title>
      <p className="aboutLead">
      QuickCart is a working online store made with MongoDB, Express, React and Node.js. Everything runs, from the
      first search to the last order status. It's a demo, so nothing is really sold or sent.
      </p>
    </div>

    <figure className="aboutWindow">
      <ApartWindow />
      <figcaption className="wrap">
        <h2>Every window is a set of flat pictures.</h2>
        <p>
          They stand at their real depth behind the glass, so walking past makes them shift the way real things do. The
          browser does it with CSS alone, without a 3D library.
        </p>
      </figcaption>
    </figure>

    <dl className="wrap ruledList">
      {PARTS.map(([name, text]) => (
        <div key={name}>
          <dt>{name}</dt>
          <dd>{text}</dd>
        </div>
      ))}
    </dl>

    <p className="wrap aboutCredits">
      About half of the product photos are by photographers on{" "}
      <a href="https://unsplash.com" target="_blank" rel="noreferrer">
        Unsplash
      </a>
      . The others and the street were made for this shop from 3D models. The running shoe is by Shopify, and the chronograph
      and the sunglasses are by Darmstadt Graphics Group, all{" "}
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

export default About;
