import { useCallback, useEffect, useId, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "../axiosIn";
import { lookingSince } from "../demo/session";
import { find, ready } from "./finder";

const KEPT = 5 * 60 * 1000;
let asked = { until: 0 };

// The list is the same for everybody, so one is enough for a few minutes. Somebody who's looking around changes the shop
// all the time, and has it in their own browser anyway.
const theList = () => {
  const since = lookingSince();
  if (asked.until < Date.now() || asked.since !== since) {
    const list = axios.get("/api/v1/finds").then(({ data }) => ready(data));
    asked = { list, since, until: since ? 0 : Date.now() + KEPT };
    list.catch(() => (asked = { until: 0 }));
  }
  return asked.list;
};

// What a search field needs to answer while you type. Put `field` on the input and `around` on the box that holds it and
// <Finds {...finds} />, which shows while it's `open`. Without the list, the field searches as it always did: with Enter.
const useFinder = (text, onLeave) => {
  const id = useId();
  const navigate = useNavigate();
  const [list, setList] = useState(null);
  const [shut, setShut] = useState(true);
  const [at, setAt] = useState(-1); // the row the keys are on; -1 is the field itself

  const found = useMemo(() => (list ? find(list, text) : null), [list, text]);
  const open = !shut && Boolean(found);
  const words = found?.meant || text.trim();
  const all = words ? `/products/${encodeURIComponent(words)}` : "/products";
  const rows = useMemo(() => (found ? [...found.products.map(({ _id }) => `/product/${_id}`), ...(found.count ? [all] : [])] : []), [found, all]);

  useEffect(() => setAt(-1), [text]);

  const wake = useCallback(() => {
    setShut(false);
    theList().then(setList, () => {});
  }, []);

  const leave = useCallback(() => {
    setShut(true);
    onLeave?.();
  }, [onLeave]);

  const keys = (e) => {
    if (!open) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      // From the last row back to the field, and the other way round
      const next = at + (e.key === "ArrowDown" ? 1 : -1);
      setAt(next >= rows.length ? -1 : next < -1 ? rows.length - 1 : next);
    } else if (e.key === "Enter" && at >= 0) {
      e.preventDefault();
      leave();
      navigate(rows[at]);
    } else if (e.key === "Escape") {
      e.preventDefault(); // the words stay in the field
      e.nativeEvent.stopImmediatePropagation(); // and a menu around it stays open
      setShut(true);
    }
  };

  // Only a sheet that lies over the page closes when the field is left. On a phone it's a part of the page, and the
  // keyboard goes away before somebody looks at it.
  const left = (e) => {
    const sheet = e.currentTarget.querySelector(".finds");
    const over = sheet && getComputedStyle(sheet).position === "absolute";
    if (over && !e.currentTarget.contains(e.relatedTarget)) setShut(true);
  };

  return {
    open,
    around: { onBlur: left },
    field: {
      role: "combobox",
      autoComplete: "off",
      "aria-autocomplete": "list",
      "aria-expanded": open,
      "aria-controls": open ? id : undefined,
      "aria-activedescendant": open && at >= 0 ? `${id}${at}` : undefined,
      onFocus: wake,
      onInput: wake, // also when it was closed and the field never lost the focus
      onKeyDown: keys,
    },
    leave,
    all,
    finds: { id, found, text, at, all, onPoint: setAt, onLeave: leave },
  };
};

export default useFinder;
