import React from "react";
import { Link } from "react-router-dom";
import MetaData from "../MetaData";
import "./About.css";

const PARTS = [
  ["The shop", "Search, categories, price and rating filters, sorting, and a page for every product."],
  ["The checkout", "A cart that remembers what you left in it, an address step, and card payment with Stripe."],
  ["Your account", "Orders and their status, reviews, a profile picture, and password reset by email."],
  ["The back office", "Admins add products, move orders along, manage people and remove reviews."],
];

const About = () => (
  <div className="wrap aboutPage">
    <MetaData title="About | QuickCart" />
    <h1>A whole shop, built from scratch.</h1>
    <p className="aboutLead">
      QuickCart is a working online store made with MongoDB, Express, React and Node.js. Everything runs, from the
      first search to the last order status. The products and brands are made up, and nothing is really sent.
    </p>

    <dl className="ruledList">
      {PARTS.map(([name, text]) => (
        <div key={name}>
          <dt>{name}</dt>
          <dd>{text}</dd>
        </div>
      ))}
    </dl>

    <div className="aboutMaker">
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
