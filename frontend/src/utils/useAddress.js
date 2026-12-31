import { useSearchParams } from "react-router-dom";

// What a list shows, kept in the page's address, so a link or the back button brings the same again. Only what differs
// from `first` is written there.
const useAddress = (first) => {
  const [query, setQuery] = useSearchParams();
  const now = Object.fromEntries(Object.keys(first).map((key) => [key, query.get(key) || first[key]]));
  const go = (to) =>
    setQuery(Object.fromEntries(Object.entries({ ...now, ...to }).filter(([key, value]) => value !== first[key])), { replace: true });
  return [now, go];
};

export default useAddress;
