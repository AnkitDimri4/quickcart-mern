import { useEffect } from "react";

const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Calls onChange with how far an element has gone past the screen, from 0 to 1, at most once
// a frame and only while it can be seen. People who ask for less motion get no calls.
// `ready` is for an element that isn't on the page from the start.
const useScrollProgress = (ref, onChange, ready = true) => {
  useEffect(() => {
    const element = ref.current;
    if (!element || still()) return undefined;
    let frame = 0;
    const measure = () => {
      frame = 0;
      const box = element.getBoundingClientRect();
      if (box.bottom < 0 || box.top > window.innerHeight) return;
      const travel = element.dataset.pinned ? box.height - window.innerHeight : box.height;
      onChange(Math.min(1, Math.max(0, -box.top / Math.max(1, travel))));
    };
    const ask = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", ask);
    };
  }, [ref, onChange, ready]);
};

export default useScrollProgress;
