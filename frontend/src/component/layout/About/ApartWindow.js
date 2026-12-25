import React, { useEffect, useRef } from "react";
import ShopWindow, { Flat, U, hang, scene } from "../../Home/ShopWindow";

const { pitch, deep } = scene;

// A shop window seen from the side. As it scrolls past, its layers slide apart.
const ApartWindow = () => {
  const box = useRef(null);

  useEffect(() => {
    const view = box.current;
    const world = view.querySelector(".world");
    let frame = 0;

    const draw = () => {
      frame = 0;
      const { top, height, width } = view.getBoundingClientRect();
      const seen = Math.min(1, Math.max(0, (window.innerHeight * 0.92 - top) / height));
      const apart = 1 + 1.7 * seen * seen * (3 - 2 * seen);
      const k = Math.min(width / 5.4, height / 4.5) / U;
      const angle = 22 + 16 * seen;
      // The layers slide out to the right, so the window moves left to stay in the middle
      const shift = (deep * U * k * apart * Math.sin((angle * Math.PI) / 180)) / 2;
      world.style.transform = `translateX(${-shift}px) rotateX(-9deg) rotateY(${-angle}deg) scale3d(${k},${k},${k * apart})`;
    };
    const ask = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };

    draw();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", draw);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", draw);
    };
  }, []);

  return (
    <div className="apart" ref={box} role="img" aria-label="A shop window coming apart into its layers">
      <div className="world">
        <Flat file="front1" style={hang(-pitch / 2, 0, pitch, 3.9, -0.55)} />
        <ShopWindow i={0} />
      </div>
    </div>
  );
};

export default ApartWindow;
