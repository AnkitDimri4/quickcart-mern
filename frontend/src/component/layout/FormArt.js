import React from "react";
import "../../styles/forms.css";

// Beside every small form: a look into one of the shop's windows
const FormArt = ({ window: n = 1 }) => (
  <div className="formArt" aria-hidden="true">
    <img src={`/shop/street/${n}-still.webp`} alt="" />
  </div>
);

export default FormArt;
