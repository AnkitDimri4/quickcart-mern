import React from "react";
import { useSelector } from "react-redux";
import useSignOut from "../../utils/useSignOut";

// Says on every page of the back office that nothing here is real, to somebody who's only looking around
const LookNote = () => {
  const { user } = useSelector((state) => state.user);
  const leave = useSignOut();
  if (!user?.demo) return null;

  return (
    <div className="lookNote">
      <div className="wrap">
        <p>
          <b>You&rsquo;re looking around.</b> The people and orders are made up, so press anything you like.
          <span> What you do stays in this tab.</span>
        </p>
        <button type="button" onClick={leave}>
          Leave
        </button>
      </div>
    </div>
  );
};

export default LookNote;
