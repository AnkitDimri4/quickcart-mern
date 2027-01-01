import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import "./OpenShop.css";

// Where each room is in the picture: `col` from the left, `row` from the top
const ROOMS = [
  {
    name: "The shop",
    text: "Search, categories, price and rating filters, sorting, sizes, colours, collections, and products you can turn around.",
    link: ["/products", "Go to the shop"],
    col: 0,
    row: 1,
  },
  {
    name: "The checkout",
    text: "A cart that remembers what you left in it, an address step, and card payment with Stripe.",
    link: ["/cart", "Open your basket"],
    col: 1,
    row: 1,
  },
  {
    name: "Your account",
    text: "Orders and their status, saved products, reviews, a profile picture, and password reset by email.",
    link: ["/account", "Go to your account"],
    col: 0,
    row: 0,
  },
  {
    name: "The back office",
    text: "Admins add products and collections, move orders along, manage people and remove reviews.",
    link: ["/look-around", "Look around in it"],
    col: 1,
    row: 0,
  },
];
const place = ({ col, row }) => ({ "--c": col, "--r": row });

// The shop with its front taken off. You start outside, and the camera goes into a room when its text comes by.
const OpenShop = ({ children }) => {
  const steps = useRef(null);
  const [at, setAt] = useState(0); // 0 is outside, 1 to 4 are the rooms

  useEffect(() => {
    const middle = new IntersectionObserver(
      (list) => list.forEach((e) => e.isIntersecting && setAt(Number(e.target.dataset.step))),
      { rootMargin: "-50% 0px" },
    );
    [...steps.current.children].forEach((step) => middle.observe(step));
    return () => middle.disconnect();
  }, []);

  return (
    <section className="openShop" data-inside={at ? "" : undefined} style={at ? place(ROOMS[at - 1]) : undefined}>
      <div className="openStage">
        <div className="openHouse">
          <h1>
            <picture>
              <source
                media="(max-width: 1000px) and (max-aspect-ratio: 1/1)"
                srcSet="/shop/open/title-tall.webp"
                width="1151"
                height="798"
              />
              <img src="/shop/open/title-wide.webp" width="2055" height="689" alt="A whole shop, built from scratch." />
            </picture>
          </h1>
          <img
            className="openRooms"
            src="/shop/open/house.webp"
            srcSet="/shop/open/house-small.webp 1600w, /shop/open/house.webp 3206w"
            sizes="(max-width: 1000px) 200vw, 130vw"
            width="3206"
            height="2036"
            alt="The shop with its front taken off. Below, shelves full of products and a checkout with a yellow trolley. Above, a room with an armchair and a portrait, and an office full of parcels."
          />
          {ROOMS.map((room, i) => (
            <i
              key={room.name}
              className="openDark"
              data-lit={!at || at === i + 1}
              style={{ ...place(room), "--i": i }}
            />
          ))}
        </div>
      </div>

      <div className="openSteps wrap" ref={steps}>
        <div className="openStep openLead" data-step="0">
          {children}
          <span className="openHint">Scroll to look inside</span>
        </div>
        {ROOMS.map((room, i) => (
          <div className="openStep" data-step={i + 1} key={room.name}>
            <span className="openPlan" style={place(room)} />
            <h2>{room.name}</h2>
            <p>{room.text}</p>
            {room.link && (
              <Link to={room.link[0]} className="btn">
                {room.link[1]}
              </Link>
            )}
          </div>
        ))}
      </div>
    </section>
  );
};

export default OpenShop;
