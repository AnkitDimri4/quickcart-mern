import React from "react";
import "./CheckoutSteps.css";

const STEPS = ["Address", "Check", "Pay"];

const CheckoutSteps = ({ activeStep }) => (
  <ol className="steps wrap" aria-label="Checkout">
    {STEPS.map((step, i) => (
      <li key={step} className={i <= activeStep ? "done" : ""} aria-current={i === activeStep ? "step" : undefined}>
        {step}
      </li>
    ))}
  </ol>
);

export default CheckoutSteps;
