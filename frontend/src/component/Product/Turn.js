import React, { useCallback, useEffect, useRef, useState } from "react";
import "./Turn.css";

const file = (folder, i) => `${folder}/${String(i + 1).padStart(2, "0")}.webp`;

// The product, photographed all the way round. Dragging sideways, or the arrow keys, turns it.
// `still` is the same view as the first picture, only sharper. The rest load when it's near the screen.
const Turn = ({ folder, frames, still, name }) => {
  const box = useRef(null);
  const drag = useRef(null);
  const [near, setNear] = useState(false);
  const [ready, setReady] = useState(false);
  const [at, setAt] = useState(0);
  const turnTo = useCallback((i) => setAt(((Math.round(i) % frames) + frames) % frames), [frames]);

  useEffect(() => {
    const watcher = new IntersectionObserver(([entry]) => entry.isIntersecting && setNear(true), {
      rootMargin: "400px",
    });
    watcher.observe(box.current);
    return () => watcher.disconnect();
  }, []);

  useEffect(() => {
    if (!near) return undefined;
    let current = true;
    const all = Array.from({ length: frames }, (_, i) => {
      const picture = new Image();
      picture.src = file(folder, i);
      return picture.decode();
    });
    Promise.all(all).then(() => current && setReady(true), () => {});
    return () => {
      current = false;
    };
  }, [near, folder, frames]);

  const down = (e) => {
    if (!ready) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, at };
  };
  const move = (e) => {
    if (!drag.current) return;
    const perFrame = box.current.offsetWidth / frames; // once across is once round
    turnTo(drag.current.at - (e.clientX - drag.current.x) / perFrame);
  };
  const up = () => {
    drag.current = null;
  };
  const key = (e) => {
    const step = { ArrowLeft: 1, ArrowRight: -1 }[e.key];
    if (!step || !ready) return;
    e.preventDefault();
    turnTo(at + step);
  };

  return (
    <div
      ref={box}
      className={ready ? "turn ready" : "turn"}
      role="slider"
      tabIndex={0}
      aria-label={`Turn the ${name}`}
      aria-valuemin={0}
      aria-valuemax={360}
      aria-valuenow={Math.round((at * 360) / frames)}
      aria-valuetext={`${Math.round((at * 360) / frames)} degrees`}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      onKeyDown={key}
    >
      <img src={at === 0 ? still : file(folder, at)} alt="" width="960" height="1200" draggable="false" />
      <p>{ready ? "Drag to turn it" : "Loading every side"}</p>
    </div>
  );
};

export default Turn;
