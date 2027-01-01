import React from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import Clock from "../Admin/Clock";
import "../Admin/Room.css";
import "./BackRoom.css";

const TODAY = ["Lights on", "Pack an order", "Change a price", "Dress a window"];
const NOTES = ["no account", "no card", "no worries"];
const PARCELS = [1, 2, 3, 4];

// The way behind the counter for everybody: the back office's own room, with an invitation on its board
const BackRoom = () => {
  const { user } = useSelector((state) => state.user);
  if (user?.role === "admin") return null; // they know the way

  return (
    <section className="desk backRoom" aria-labelledby="backRoom">
      <div className="deskRoom">
        <div className="deskScene">
          <picture>
            <source media="(max-width: 700px)" srcSet="/shop/office/room-phone.webp" />
            <img src="/shop/office/room.webp" alt="" loading="lazy" />
          </picture>
          <div className="deskParcels" aria-hidden="true">
            {PARCELS.map((n) => (
              <img key={n} src={`/shop/office/parcel-${n}.webp`} alt="" loading="lazy" />
            ))}
          </div>
          <div className="deskSheet">
            <h3>Today</h3>
            <ul className="todo">
              {TODAY.map((thing, i) => (
                <li key={thing} className={i ? undefined : "done"}>
                  {thing}
                </li>
              ))}
            </ul>
          </div>
          {NOTES.map((note) => (
            <span key={note} className="deskNote">
              {note}
            </span>
          ))}
        </div>
        <Clock />
        <div className="deskWords">
          <h2 id="backRoom">Run the shop for a while.</h2>
          <p>Come behind the counter. The orders and people back here are made up, so nothing can go wrong.</p>
          <Link to="/look-around" className="btn light">
            Open the back office
          </Link>
        </div>
      </div>
    </section>
  );
};

export default BackRoom;
