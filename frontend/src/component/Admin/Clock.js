import React, { useEffect, useState } from "react";
import { INDIA } from "../../utils/office";

// The hands of the clock on the wall. They show the shop's time.
const Clock = () => {
  const read = () => ((Date.now() + INDIA) / 1000) % 43200;
  const [seconds, setSeconds] = useState(read);
  const [start] = useState(() => Math.floor(read() % 60));

  useEffect(() => {
    const tick = setInterval(() => setSeconds(read()), 5000);
    return () => clearInterval(tick);
  }, []);

  return (
    <span className="deskClock" aria-hidden="true">
      <img src="/shop/office/clock.webp" alt="" />
      <span>
        <i style={{ rotate: `${seconds / 120}deg` }} />
        <i style={{ rotate: `${(seconds / 10) % 360}deg` }} />
        <i style={{ animationDelay: `-${start}s` }} />
      </span>
    </span>
  );
};

export default Clock;
