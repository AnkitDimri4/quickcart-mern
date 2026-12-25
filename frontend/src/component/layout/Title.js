import React, { useEffect, useRef, useState } from "react";
import { useSway } from "../../utils/useSway";
import { Mark } from "./Logo";
import "./Title.css";

const LEAVES = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
const calm = () => document.hidden || window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// One leaf of a station board. It flips through a few letters before it stops at its own.
const Flap = ({ letter, wait }) => {
  const [left, setLeft] = useState(() => (calm() || !LEAVES.includes(letter) ? 0 : 5 + wait));

  useEffect(() => {
    if (!left) return undefined;
    const next = setTimeout(() => setLeft(left - 1), 65);
    return () => clearTimeout(next);
  }, [left]);

  return (
    <i className="flap">
      <b key={left}>{left ? LEAVES[(LEAVES.indexOf(letter) - left + 72) % 36] : letter}</b>
    </i>
  );
};

const PriceTag = ({ number, one }) => (
  <i className="titleTag" aria-hidden="true">
    <i data-sway="">
      <b>
        <strong>{number}</strong>
        <small>{number === 1 ? one : `${one}s`}</small>
      </b>
    </i>
  </i>
);

// The two cords from the nail to the corners of a door sign
const cords = (
  <svg className="cords" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">
    <path d="M50 4 10 40M50 4 90 40" vectorEffect="non-scaling-stroke" />
  </svg>
);

// What a sign needs besides its words
const PARTS = {
  door: cords,
  "door-back": cords,
  badge: <i className="slot" />,
  fob: (
    <i className="keyRing" aria-hidden="true">
      <i data-sway="">
        <svg viewBox="0 0 48 132">
          <path d="M24 3a21 21 0 0 1 5 41.4V120l-5 6-5-6V44.4A21 21 0 0 1 24 3Zm0 9a12 12 0 1 0 0 24 12 12 0 0 0 0-24Z" />
          <path d="M29 84h13v9H37v5h5v11H29Z" />
        </svg>
      </i>
    </i>
  ),
  dots: (
    <svg className="eye" viewBox="0 0 48 32" aria-hidden="true">
      <path d="M2 16Q12 3 24 3T46 16Q36 29 24 29T2 16Z" />
      <circle cx="24" cy="16" r="6.5" />
    </svg>
  ),
  bubble: <i className="tail" />,
  packed: (
    <svg className="sideUp" viewBox="0 0 60 50" aria-hidden="true">
      <path d="M14 2 26 16H19V38H9V16H2ZM46 2 58 16H51V38H41V16H34ZM2 43H58V48H2Z" />
    </svg>
  ),
  label: (
    <i className="postage" aria-hidden="true">
      <Mark />
    </i>
  ),
  card: (
    <i className="cardMark" aria-hidden="true">
      <Mark />
    </i>
  ),
};

const BY_LETTER = ["bubble", "built", "packed", "paper", "keys", "dots"];
const HANGS = ["door", "door-back", "badge"]; // the whole sign swings
const IN_THE_SUN = ["block", "wall"];

// A page's title. On a street every shop has a different sign, so every page has one too: `look` says which (Title.css).
// tag={[4, "thing"]} adds how many there are, `edge` is the colour of the block letters' edge, `below` stands under the words.
const Title = ({ look = "block", edge, tag, below, children }) => {
  const title = useRef(null);
  const words = [].concat(children).join("").split(" ");
  const letters = words.join("").length;
  const inPieces = look === "board" || BY_LETTER.includes(look);
  const hangs = HANGS.includes(look);
  useSway(title, look === "paper" ? letters : tag || hangs || look === "fob" ? 1 : 0);

  // The pointer is the sun: the shadow of the letters turns away from it. Or it holds the magnifying glass.
  const lens = look === "lens";
  const follows = lens || IN_THE_SUN.includes(look);
  useEffect(() => {
    if (!follows || !window.matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) return undefined;
    const sign = title.current;
    let frame = 0;
    const follow = ({ clientX, clientY }) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (lens) {
          const { left, top, width, height } = sign.getBoundingClientRect();
          sign.style.setProperty("--x", `${Math.max(0, Math.min(width, clientX - left)).toFixed(0)}px`);
          sign.style.setProperty("--y", `${Math.max(0, Math.min(height, clientY - top)).toFixed(0)}px`);
        } else sign.style.setProperty("--sun", ((clientX / window.innerWidth) * 2 - 1).toFixed(3));
      });
    };
    window.addEventListener("pointermove", follow, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", follow);
    };
  }, [follows, lens]);

  let n = 0;
  const pieces = (word) =>
    [...word].map((letter) => {
      const i = n++;
      if (look === "board") return <Flap key={i} letter={letter.toUpperCase()} wait={i} />;
      return (
        <i
          key={i}
          className="letter"
          data-letter={letter}
          data-sway={look === "paper" ? "" : undefined}
          style={{ "--i": i, "--done": Math.min(1, Math.max(0.04, 1.4 - (1.5 * i) / letters)).toFixed(2) }}
        >
          {letter}
        </i>
      );
    });

  const sign = (
    <>
      {words.map((word, w) => {
        const last = w === words.length - 1;
        const load = look === "cart" && word === "basket";
        return (
          <React.Fragment key={w}>
            {w > 0 && " "}
            <span
              className={load ? "word load" : "word"}
              data-word={word}
              style={{ "--w": w }}
              aria-hidden={inPieces || undefined}
            >
              {inPieces ? pieces(word) : word}
              {load && (
                <>
                  <svg className="push" viewBox="0 0 60 100" preserveAspectRatio="none" aria-hidden="true">
                    <path d="M3 3H20Q28 3 30.5 11L52 90Q54 98 60 98" />
                  </svg>
                  <i className="wheel" />
                  <i className="wheel" />
                </>
              )}
              {tag && last && look !== "board" && <PriceTag number={tag[0]} one={tag[1]} />}
            </span>
          </React.Fragment>
        );
      })}
      {look === "board" && tag && (
        <span className="word number" aria-hidden="true">
          {pieces(String(tag[0]).padStart(2, "0"))}
        </span>
      )}
      {lens && (
        <>
          <i className="glass" data-words={words.join(" ")} aria-hidden="true" />
          <i className="handle" aria-hidden="true" />
        </>
      )}
      {PARTS[look]}
      {below}
    </>
  );

  return (
    <h1
      ref={title}
      className={`shopTitle look-${look}`}
      aria-label={inPieces ? words.join(" ") : undefined}
      style={edge && { "--edge": edge }}
    >
      {hangs ? (
        <span className="hanging" data-sway="">
          {sign}
        </span>
      ) : (
        sign
      )}
    </h1>
  );
};

export default Title;
