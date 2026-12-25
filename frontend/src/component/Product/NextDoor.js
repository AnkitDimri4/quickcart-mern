import React from "react";
import { Link } from "react-router-dom";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { placesLeft } from "./mosaic";
import "./NextDoor.css";

// The sign at the end of a list, showing the way on. It fills up the last row. With onlyHoles
// it stays away when that row is already full.
const NextDoor = ({ to, line, name, count, large, onlyHoles }) => {
  const { of4, of3, of2 } = placesLeft(count, large);
  const full = onlyHoles ? `${of4 === 4 ? " full4" : ""}${of3 === 3 ? " full3" : ""}${of2 === 2 ? " full2" : ""}` : "";

  return (
    <Link
      to={to}
      className={`nextDoor${full}`}
      style={{ "--of4": of4, "--of3": of3, "--of2": of2 }}
      onClick={() => window.scrollTo(0, 0)}
    >
      <span>{line}</span>
      <b>{name}</b>
      <ArrowForwardIcon />
    </Link>
  );
};

export default NextDoor;
