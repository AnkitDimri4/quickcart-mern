import { useCallback, useEffect, useRef, useState } from "react";

const drafts = new Map(); // what was typed and not saved, by form. It's kept until the tab is closed or reloaded.

// The answers of a long form, as they're saved and as they are now. Going away and coming back keeps what was typed,
// closing the tab asks first, and Ctrl or Cmd and S saves. `place` goes on the form itself.
const useDraft = (key, first) => {
  const place = useRef(null);
  const [saved, setSaved] = useState(first);
  const [form, setForm] = useState(() => drafts.get(key) || saved);
  const changed = form !== saved;

  const set = useCallback((change) => setForm((now) => ({ ...now, ...(typeof change === "function" ? change(now) : change) })), []);
  const start = (next) => {
    setSaved(next);
    setForm(next);
  };
  // `sent` is in the shop now, as `next`. Something typed while it was on its way stays.
  const settle = (next, sent) => {
    setSaved(next);
    setForm((now) => (now === sent ? next : now));
  };

  useEffect(() => {
    if (!changed) {
      drafts.delete(key);
      return undefined;
    }
    drafts.set(key, form);
    const ask = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", ask);
    return () => window.removeEventListener("beforeunload", ask);
  }, [changed, form, key]);

  useEffect(() => {
    const keys = (e) => {
      if (e.key !== "s" || !(e.metaKey || e.ctrlKey)) return;
      e.preventDefault();
      document.activeElement?.blur(); // so a word that's still being typed is added first
      setTimeout(() => place.current?.requestSubmit());
    };
    window.addEventListener("keydown", keys);
    return () => window.removeEventListener("keydown", keys);
  }, []);

  return { place, form, saved, changed, set, start, settle, undo: () => setForm(saved), forget: () => drafts.delete(key) };
};

export default useDraft;
