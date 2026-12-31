import { flushSync } from "react-dom";

// Changes a list, and whatever stays in it glides to its new place, where the browser can do that. Each thing in the list
// needs a `viewTransitionName` of its own.
const smoothly = (change) => {
  if (!document.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) change();
  // A newer change cuts an older glide short, which is fine
  else document.startViewTransition(() => flushSync(change)).ready.catch(() => {});
};

export default smoothly;
