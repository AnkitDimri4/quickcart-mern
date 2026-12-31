import { useCallback, useEffect, useRef, useState } from "react";
import axios from "../axiosIn";
import smoothly from "./smoothly";
import useFetch from "./useFetch";

const EVERY = 60 * 1000;

// Like useFetch, and it asks again every minute while somebody looks at the page. What's there stays until there's
// something newer, also when the server doesn't answer.
const useLive = (url) => {
  const { data, error, retry } = useFetch(url);
  const [newer, setNewer] = useState(null);
  const shown = useRef("");
  const now = newer || data;

  useEffect(() => {
    shown.current = JSON.stringify(now);
  }, [now]);

  const refresh = useCallback(async () => {
    try {
      const { data: next } = await axios.get(url);
      if (JSON.stringify(next) !== shown.current) smoothly(() => setNewer(next));
    } catch {
      // The next minute tries again
    }
  }, [url]);

  useEffect(() => {
    const timer = setInterval(() => document.visibilityState === "visible" && refresh(), EVERY);
    return () => clearInterval(timer);
  }, [refresh]);

  return { data: now, error: error && !newer, retry, refresh };
};

export default useLive;
