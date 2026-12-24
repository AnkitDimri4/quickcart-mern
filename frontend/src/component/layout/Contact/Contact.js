import React from "react";
import MetaData from "../MetaData";
import "../About/About.css";

const WAYS = [
  ["Email", "dimri.ankitdimri@gmail.com", "mailto:dimri.ankitdimri@gmail.com"],
  ["LinkedIn", "ankit-dimri-a6ab98263", "https://linkedin.com/in/ankit-dimri-a6ab98263"],
  ["GitHub", "AnkitDimri4", "https://github.com/AnkitDimri4"],
  ["LeetCode", "user4612MW", "https://leetcode.com/u/user4612MW/"],
];

const Contact = () => (
  <div className="wrap aboutPage">
    <MetaData title="Contact | QuickCart" />
    <h1>Say hello.</h1>
    <p className="aboutLead">
      Questions about QuickCart, or a shop of your own to build? Email is the quickest way to reach me.
    </p>
    <div className="ruledList">
      {WAYS.map(([name, text, href]) => (
        <a key={name} href={href} {...(href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}>
          <strong>{name}</strong>
          <span>{text}</span>
        </a>
      ))}
    </div>
  </div>
);

export default Contact;
