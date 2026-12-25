import { useCallback, useEffect, useState } from "react";
import axios from "../axiosIn";

const NOTHING = { data: null, error: false, status: 0 };

// Reads one address from the shop's server. A newer address, or leaving the page, drops the
// answer to an older one.
const useFetch = (url) => {
  const [answer, setAnswer] = useState(NOTHING);
  const [tries, setTries] = useState(0);

  useEffect(() => {
    const control = new AbortController();
    setAnswer(NOTHING);
    axios
      .get(url, { signal: control.signal })
      .then(({ data }) => setAnswer({ data, error: false, status: 200 }))
      .catch((err) => {
        if (!control.signal.aborted) setAnswer({ data: null, error: true, status: err.response?.status || 0 });
      });
    return () => control.abort();
  }, [url, tries]);

  return { ...answer, retry: useCallback(() => setTries((n) => n + 1), []) };
};

export default useFetch;
