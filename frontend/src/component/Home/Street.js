import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useMediaQuery } from "@mui/material";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import { rupees } from "../../utils/catalog";
import ShopWindow, { Flat, LAP, U, hang, scene } from "./ShopWindow";
import "./Street.css";

// The street outside the shop. Scrolling walks you past the windows and in through the door.
// Everything is measured in metres: x along the street, y behind the glass, z up from the ground.
const { pitch, w, dist, eye, slugs, items } = scene;
const DOOR = slugs.length + 1; // the stops: 0 is the wall you start at, then each window, then the door

// The walk, in screen heights of scrolling
const REST = 0.08;
const MOVE = 0.62;
const STAND = 0.3;
const ENTER = 0.95;
const INSIDE = 3.4; // metres walked forward at the door
const LENGTH = REST + DOOR * MOVE + slugs.length * STAND + REST + ENTER;

const clamp = (n, low = 0, high = 1) => Math.min(high, Math.max(low, n));
const ease = (n) => n * n * (3 - 2 * n);
const stopX = (stop, start) => (stop === 0 ? start : (stop - 1) * pitch);
const timeAt = (stop) =>
  stop === 0 ? 0 : REST + stop * MOVE + (stop - 1) * STAND + (stop === DOOR ? REST : STAND) / 2;

// Where you are after scrolling for `time`
const walk = (time, start) => {
  let t = time - REST;
  for (let stop = 1; stop <= DOOR; stop += 1) {
    const stand = stop === DOOR ? REST : STAND;
    if (t < MOVE + stand) {
      const from = stopX(stop - 1, start);
      const x = from + (stopX(stop, start) - from) * ease(clamp(t / MOVE));
      return { x, inside: 0, at: t > MOVE / 2 ? stop : stop - 1 };
    }
    t -= MOVE + stand;
  }
  return { x: stopX(DOOR), inside: INSIDE * ease(clamp(t / ENTER)), at: DOOR };
};

// On a phone a name is written word under word. A short first word stays with the next: "The quiet" over "corner".
const inTwo = (name) => name.replace(/^(\S{1,3}) /, "$1\u00a0");

const Street = ({ collections, total }) => {
  const still = useMediaQuery("(prefers-reduced-motion: reduce)", { noSsr: true });
  const section = useRef(null);
  const [at, setAt] = useState(0);
  const navigate = useNavigate();
  const windows = useMemo(
    () => slugs.map((slug) => (collections || []).find((collection) => collection.slug === slug)),
    [collections]
  );

  // A tag for each thing in a window that the shop really sells
  const tags = useMemo(
    () =>
      items.flatMap((points, i) =>
        points
          .map((point) => ({
            ...point,
            middle: i * pitch,
            id: `${i}:${point.key}`,
            product: windows[i]?.cover.find(({ image }) => image?.url?.startsWith(`/shop/${point.key}`)),
          }))
          .filter(({ product }) => product)
      ),
    [windows]
  );
  const latest = useRef(tags);
  latest.current = tags;
  const open = useRef((i, key) => {
    const tag = latest.current.find(({ id }) => id === `${i}:${key}`);
    if (tag) navigate(`/product/${tag.product._id}`);
  });

  useEffect(() => {
    const root = section.current;
    if (still || !root) return undefined;
    const page = document.documentElement;
    const pick = (name) => root.querySelector(name);
    const [view, world, glass, hello, veil] = [".streetView", ".world", ".glass", ".hello", ".veil"].map(pick);
    const groups = [...root.querySelectorAll("[data-x]")].map((el) => ({ el, x: Number(el.dataset.x), on: true }));
    const marks = [...root.querySelectorAll(".tag")].map((el, n) => ({ el, on: null, ...tags[n] }));
    const now = { time: null, x: 0, y: 0 };
    const goal = { x: 0, y: 0 };
    let [S, vw, vh, wide, start, frame, last, stop] = [0, 0, 0, true, 0, 0, 0, -1];

    const draw = (time) => {
      frame = 0;
      const box = root.getBoundingClientRect();
      const share = 1 - Math.exp(-clamp(time - last, 8, 64) / 110);
      last = time;
      const target = clamp(-box.top / vh, 0, LENGTH);
      now.time = now.time === null ? target : now.time + (target - now.time) * share;
      now.x += (goal.x - now.x) * share;
      now.y += (goal.y - now.y) * share;

      const { x: here, inside, at: next } = walk(now.time, start);
      const x = here + now.x;
      const k = S / U;
      world.style.transform = `scale3d(${k},${k},${k}) translate3d(${-x * U}px,${now.y * U}px,${inside * U}px)`;
      glass.style.transform = `translate3d(${-x * S}px,${now.y * S}px,0)`;
      groups.forEach((group) => {
        const on = Math.abs(group.x - x) < 6.6;
        if (on !== group.on) group.el.style.display = on ? "" : "none";
        group.on = on;
      });
      marks.forEach((mark) => {
        const near = dist / (dist + mark.y);
        const side = (mark.x - x) * S * near;
        // Only while it can be seen through its own window
        const on = Math.abs(side) < vw / 2 - 24 && Math.abs(x + side / S - mark.middle) < w / 2 - 0.05;
        if (on !== mark.on) mark.el.classList.toggle("on", on);
        mark.on = on;
        if (on) mark.el.style.transform = `translate3d(${side}px,${(eye - mark.z + now.y) * S * near}px,0)`;
      });

      // On a wide screen the greeting is painted on the wall. On a phone it fades as you set off.
      const shown = wide ? 1 : clamp(1 - now.time / 0.3);
      hello.style.transform = wide ? `translate3d(${(start - x) * S}px,0,0)` : "";
      hello.style.opacity = shown;
      hello.style.visibility = shown > 0 && here < start + 3 ? "" : "hidden";

      const light = clamp((inside - 2.3) / 0.9);
      veil.style.opacity = light;
      page.toggleAttribute("data-night", light < 0.5 && box.bottom > 80);
      if (next !== stop) setAt(next);
      stop = next;

      const left = Math.max(Math.abs(target - now.time), Math.abs(goal.x - now.x), Math.abs(goal.y - now.y));
      if (left > 0.0004) frame = requestAnimationFrame(draw);
    };
    const ask = () => {
      if (frame) return;
      last = performance.now() - 16;
      frame = requestAnimationFrame(draw);
    };
    const scrolled = () => {
      if (root.getBoundingClientRect().bottom > -vh) ask();
    };
    const measure = () => {
      vw = view.clientWidth;
      vh = view.clientHeight;
      wide = vw / vh > 0.95;
      S = Math.max(Math.min(vw / 4.2, vh / 2.7), Math.min(vw / 2.1, vh / 2.9));
      start = wide ? -1.55 : -0.35;
      root.classList.toggle("narrow", !wide);
      view.style.setProperty("--s", `${S}px`);
      view.style.setProperty("--edge", Math.min(1.5, vw / S / 2 - 0.1));
      view.style.perspective = `${dist * S}px`;
      cancelAnimationFrame(frame);
      draw(performance.now());
    };
    const look = (e) => {
      if (e.pointerType !== "mouse") return;
      goal.x = (e.clientX / vw - 0.5) * 0.24;
      goal.y = (e.clientY / vh - 0.5) * 0.05;
      ask();
    };

    measure();
    window.addEventListener("scroll", scrolled, { passive: true });
    window.addEventListener("resize", measure);
    view.addEventListener("pointermove", look, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scrolled);
      window.removeEventListener("resize", measure);
      view.removeEventListener("pointermove", look);
      page.removeAttribute("data-night");
    };
  }, [still, tags]);

  const go = (stop) => () => {
    const { top: from } = section.current.getBoundingClientRect();
    const high = section.current.firstChild.clientHeight;
    window.scrollTo({ top: window.scrollY + from + timeAt(stop) * high, behavior: "smooth" });
  };
  const lift = (id, up) => () =>
    section.current.querySelectorAll(`[data-thing="${id}"]`).forEach((el) => el.classList.toggle("up", up));

  const open5 = windows.every(Boolean);
  const greeting = (
    <>
      <h1>Go window shopping.</h1>
      <p>
        {open5 && total
          ? `Five windows, ${total} things, and nobody asking if you need help.`
          : "The lights are on and nobody will ask if you need help."}
      </p>
    </>
  );

  if (still) {
    return (
      <section className="streetStill">
        <div className="wrap">
          {greeting}
          <Link to="/products" className="btn light">
            See everything
          </Link>
        </div>
        <div className="stillRow">
          {slugs.map((slug, i) => (
            <Link key={slug} to={windows[i] ? `/collections/${slug}` : "/products"}>
              <img src={`/shop/street/${i}-still.webp`} alt="" width="1824" height="960" />
              <span>{windows[i]?.name || "See everything"}</span>
            </Link>
          ))}
        </div>
      </section>
    );
  }

  const current = at > 0 && at < DOOR ? windows[at - 1] : null;
  return (
    <section
      className="street"
      ref={section}
      style={{ height: `calc(${LENGTH + 1} * var(--screen))` }}
      aria-label="The shop's windows"
    >
      <div className="streetView">
        <div className="world" aria-hidden="true">
          <Flat file="pavement" style={hang(9.25 - 13.5, -1.65, 27, 1.7)} />
          <Flat file="5-back" style={hang(slugs.length * pitch - 3.2, 0.06, 6.4, 2.94, 2.6)} />
          {slugs.map((slug, i) => (
            <ShopWindow key={slug} i={i} onOpen={open.current} />
          ))}
          {Array.from({ length: 8 }, (_, n) => (
            <Flat
              key={n}
              file={`front${n}`}
              data-x={(n - 1) * pitch}
              style={hang((n - 1.5) * pitch - LAP, 0, pitch + 2 * LAP, 3.9)}
            />
          ))}
        </div>

        <div className="glass">
          {windows.map(
            (collection, i) =>
              collection && (
                <h2 key={collection._id} style={{ left: `calc(var(--s) * (${i * pitch} - var(--edge)))` }}>
                  {inTwo(collection.name)}
                </h2>
              )
          )}
        </div>

        <div className="tags">
          {tags.map(({ id, product }) => (
            <Link
              key={id}
              to={`/product/${product._id}`}
              className="tag"
              onPointerEnter={lift(id, true)}
              onPointerLeave={lift(id, false)}
              onFocus={lift(id, true)}
              onBlur={lift(id, false)}
            >
              <span className="priceTag">
                {rupees(product.price)}
                <b>{product.name}</b>
              </span>
            </Link>
          ))}
        </div>

        <div className="hello">
          {greeting}
          <div className="helloLinks">
            <button type="button" className="btn light" onClick={go(1)}>
              Take a walk <ArrowDownwardIcon fontSize="small" />
            </button>
            <Link to="/products">Go straight in</Link>
          </div>
        </div>

        <div className={at > 0 ? "streetBar on" : "streetBar"}>
          <p aria-live="polite">
            {current ? current.line : at === DOOR ? "The door is open." : "This window is still being filled."}
          </p>
          <Link to={current ? `/collections/${current.slug}` : "/products"}>
            {current ? "Look inside this window" : "See everything"}
          </Link>
          <ol>
            {slugs.map((slug, i) => (
              <li key={slug}>
                <button
                  type="button"
                  aria-label={`Window ${i + 1}${windows[i] ? `, ${windows[i].name}` : ""}`}
                  aria-current={at === i + 1 || undefined}
                  onClick={go(i + 1)}
                >
                  <i />
                </button>
              </li>
            ))}
          </ol>
        </div>
        <div className="veil" />
      </div>
    </section>
  );
};

export default Street;
