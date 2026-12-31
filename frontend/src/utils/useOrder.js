import { useState } from "react";

// Puts things in order, given by their ids: dragged with a mouse, or one is chosen and moved with buttons, which works on
// a phone and with the keyboard too. `drag` goes on each thing.
const useOrder = (ids, onChange) => {
  const [held, setHeld] = useState(null);
  const [chosen, setChosen] = useState(null);

  const move = (id, to) => {
    const rest = ids.filter((one) => one !== id);
    rest.splice(to, 0, id);
    onChange(rest);
  };

  const drag = (id) => ({
    draggable: true,
    onDragStart: (e) => {
      e.dataTransfer.effectAllowed = "move";
      e.dataTransfer.setData("text/plain", String(id));
      setHeld(id);
    },
    onDragEnter: () => held && held !== id && move(held, ids.indexOf(id)),
    onDragOver: (e) => held && e.preventDefault(),
    onDrop: (e) => e.preventDefault(), // a browser may open what is dropped
    onDragEnd: () => setHeld(null),
  });

  return { held, chosen, at: ids.indexOf(chosen), choose: (id) => setChosen(id === chosen ? null : id), move, drag };
};

export default useOrder;
