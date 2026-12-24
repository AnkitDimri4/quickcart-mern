import React from "react";

const ShopError = ({ onRetry }) => (
  <div className="notice panel" role="alert">
    <h2>The shop isn't answering</h2>
    <p>Its server may still be starting, which can take up to a minute.</p>
    <button type="button" className="btn" onClick={onRetry}>
      Try again
    </button>
  </div>
);

export default ShopError;
