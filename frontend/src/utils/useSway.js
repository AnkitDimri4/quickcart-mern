import { useEffect } from "react";

const PULL = 42; // gravity, brings a tag back
const AIR = 1.7; // slows it down
const within = (n, most) => Math.max(-most, Math.min(most, n));

// Everything marked data-sway inside the box swings when the pointer brushes past, and a little when the page scrolls
export const useSway = (box, count) => {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const place = box.current;
    const all = [...place.querySelectorAll("[data-sway]")].map((el) => ({ el, angle: 0, speed: 0 }));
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

    // A tag that slid along the rail swings on when it stops
    const stop = (e) => push(e.target.classList.contains("hang") && all.find(({ el }) => e.target.contains(el)), -52);

    const scroll = () => {
      const by = within((window.scrollY - top) / 5, 12);
      top = window.scrollY;
      all.forEach((tag, i) => push(tag, i % 2 ? by : -by));
    };

    all.forEach((tag, i) => push(tag, i % 2 ? 44 : -36)); // just hung up
    place.addEventListener("pointermove", brush);
    place.addEventListener("animationend", stop);
    window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      place.removeEventListener("pointermove", brush);
      place.removeEventListener("animationend", stop);
      window.removeEventListener("scroll", scroll);
    };
  }, [box, count]);
};
