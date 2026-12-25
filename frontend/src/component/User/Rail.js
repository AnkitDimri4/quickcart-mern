import React, { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import "./Rail.css";

const PULL = 42; // gravity, brings a tag back
const AIR = 1.7; // slows it down
const within = (n, most) => Math.max(-most, Math.min(most, n));

// Paper tags on a steel rail. They swing when the pointer brushes past, and a little when the page scrolls.
const Rail = ({ label, tags }) => {
  const rail = useRef(null);
  const count = tags.length;

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const all = [...rail.current.querySelectorAll(".hangTag")].map((el) => ({ el, angle: 0, speed: 0 }));
    let frame = 0;
    let last = 0;
    let top = window.scrollY;

    const step = (now) => {
      const time = within((now - last) / 1000, 0.03);
      last = now;
      let moving = false;
      all.forEach((tag) => {
        tag.speed -= (PULL * tag.angle + AIR * tag.speed) * time;
        tag.angle += tag.speed * time;
        const still = Math.abs(tag.angle) < 0.04 && Math.abs(tag.speed) < 0.3;
        if (still) tag.angle = tag.speed = 0;
        else moving = true;
        tag.el.style.transform = still
          ? ""
          : `perspective(900px) rotate(${tag.angle.toFixed(2)}deg) rotateY(${within(tag.speed / 5, 14).toFixed(2)}deg)`;
      });
      frame = moving ? requestAnimationFrame(step) : 0;
    };

    const push = (tag, force) => {
      if (!tag) return;
      tag.speed = within(tag.speed + force, 80);
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(step);
    };

    const brush = (e) => {
      const at = e.pointerType === "touch" ? -1 : all.findIndex(({ el }) => el.contains(e.target));
      if (at < 0) return;
      push(all[at], -e.movementX);
      push(all[at - 1], -e.movementX / 5);
      push(all[at + 1], -e.movementX / 5);
    };

    const scroll = () => {
      const by = within((window.scrollY - top) / 5, 12);
      top = window.scrollY;
      all.forEach((tag, i) => push(tag, i % 2 ? by : -by));
    };

    const box = rail.current;
    all.forEach((tag, i) => push(tag, i % 2 ? 44 : -36)); // just hung up
    box.addEventListener("pointermove", brush);
    window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      box.removeEventListener("pointermove", brush);
      window.removeEventListener("scroll", scroll);
    };
  }, [count]);

  return (
    <nav className="wrap rail" aria-label={label} ref={rail}>
      {tags.map(({ name, text, to, photo, mark }) => (
        <div className="hang" key={to}>
          <Link to={to} className="hangTag">
            <i className="tagShade" />
            <span className="tagCard">
              <span className="tagShot">
                <img src={photo} alt="" width="480" height="600" />
                {mark && <b className="priceTag">{mark}</b>}
              </span>
              <span className="tagName">
                <strong>{name}</strong>
                <span>{text}</span>
              </span>
            </span>
          </Link>
        </div>
      ))}
    </nav>
  );
};

export default Rail;
