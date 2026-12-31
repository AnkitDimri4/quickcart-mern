import React from "react";
import { CATEGORIES, edgeOf, offerPercent } from "../../utils/catalog";
import NumberInput from "./NumberInput";
import "./Studio.css";

const Layer = ({ part, className }) => (
  <picture className={className}>
    <source media="(max-width: 700px)" srcSet={`/shop/office/studio-phone${part}.webp`} />
    <source media="(max-width: 1000px)" srcSet={`/shop/office/studio-tablet${part}.webp`} />
    <img src={`/shop/office/studio${part}.webp`} alt="" />
  </picture>
);
const paper = (size) => `url(/shop/office/studio${size}-paper.webp)`;
const PAPER = { "--wide": paper(""), "--tablet": paper("-tablet"), "--phone": paper("-phone") };

// The longer the name, the smaller it's written
const sizeOf = ({ length }) => (length <= 13 ? 16 : length <= 28 ? 12 : length <= 66 ? 8 : 5.8);

const Cell = ({ area, label, children }) => (
  <label className={`slateCell ${area}`}>
    <span>{label}</span>
    {children}
  </label>
);

// A photo studio. What it is and what it costs are written on the film slate in front of the lens, its first pictures stand
// on the paper, and the paper has the product's colour. `claps` and `flashes` count: with each one more, the slate claps
// or the lamps flash.
const Studio = ({ form, set, brands, claps, flashes, over, onFiles }) => {
  const [first, ...others] = form.pictures;
  const offer = offerPercent({ price: Number(form.price), oldPrice: Number(form.oldPrice) });
  const wrongOffer = form.oldPrice !== "" && !(Number(form.oldPrice) > Number(form.price));

  return (
    <div className="studio" style={{ "--paper": form.accent || edgeOf(form.category) || "#e8e6e1" }}>
      <Layer part="" />
      <i className="studioPaper" style={PAPER} />
      {others.slice(0, 2).map(({ id, src }) => (
        <img key={id} className="studioBehind" src={src} alt="" />
      ))}
      <label className={`studioPrint${first ? "" : " empty"}${over ? " over" : ""}`}>
        {first ? (
          <img src={first.src} alt="" />
        ) : (
          <span>
            <strong>Drop its pictures here</strong>
            or press to choose them
          </span>
        )}
        <input
          type="file"
          accept="image/*"
          multiple
          required={!first}
          aria-label="Add pictures"
          onChange={({ target }) => {
            onFiles([...target.files]);
            target.value = "";
          }}
        />
      </label>
      {flashes > 0 && <i key={flashes} className="studioFlash" />}

      <div className="slate">
        <Cell area="name" label="Product">
          <textarea
            required
            rows="2"
            maxLength="120"
            placeholder="New product"
            style={{ "--fit": sizeOf(form.name || "New product") }}
            value={form.name}
            onChange={(e) => set({ name: e.target.value.replace(/\n/g, " ") })}
            onKeyDown={(e) => e.key === "Enter" && e.preventDefault()}
          />
        </Cell>
        <Cell area="kind" label="Kind">
          <select required value={form.category} onChange={(e) => set({ category: e.target.value })}>
            <option value="">Choose…</option>
            {CATEGORIES.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </Cell>
        <Cell area="brand" label="Brand">
          <input type="text" list="brands" maxLength="60" placeholder="None" value={form.brand} onChange={(e) => set({ brand: e.target.value })} />
          <datalist id="brands">
            {brands.map((brand) => (
              <option key={brand} value={brand} />
            ))}
          </datalist>
        </Cell>
        <Cell area="price" label="Price">
          <span className="slateTag">
            ₹<NumberInput required maxLength={11} placeholder="0" value={form.price} onChange={(price) => set({ price })} />
          </span>
        </Cell>
        <Cell area="old" label={offer ? `Before, ${offer}% off now` : "Before an offer"}>
          <NumberInput
            maxLength={11}
            placeholder="No offer"
            value={form.oldPrice}
            problem={wrongOffer ? "The price before the offer has to be higher than the price now" : ""}
            onChange={(oldPrice) => set({ oldPrice })}
          />
        </Cell>
        <Cell area="stock" label="In stock">
          <NumberInput whole required maxLength={4} placeholder="0" value={form.Stock} onChange={(Stock) => set({ Stock })} />
        </Cell>
      </div>
      <Layer key={claps} part="-stick" className={claps ? "studioStick clap" : "studioStick"} />
    </div>
  );
};

export default Studio;
