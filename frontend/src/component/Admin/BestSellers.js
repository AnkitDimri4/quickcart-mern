import React, { useState } from "react";
import { Link } from "react-router-dom";
import { rupees } from "../../utils/catalog";
import { lastsText } from "../../utils/office";
import smoothly from "../../utils/smoothly";
import "./BestSellers.css";

const money = (sum) => rupees(Math.round(sum));
const WAYS = [
  ["sold", "Things", ({ sold }) => sold, ({ sum }) => money(sum)],
  ["sum", "Money", ({ sum }) => money(sum), ({ sold }) => `${sold} sold`],
];

// What sold best in the last 30 days. Each bar is the product's own picture, stretched as far as it sold.
const BestSellers = ({ best }) => {
  const [chosen, setChosen] = useState(WAYS[0]);
  const [by, , large, small] = chosen;
  const list = [...best].sort((a, b) => b[by] - a[by]).slice(0, 5);

  return (
    <section className="wrap sellers">
      <div className="sellersHead">
        <h2>Selling best</h2>
        <div role="group" aria-label="Count">
          {WAYS.map((way) => (
            <button key={way[0]} type="button" aria-pressed={way === chosen} onClick={() => smoothly(() => setChosen(way))}>
              {way[1]}
            </button>
          ))}
        </div>
      </div>
      {list.length ? (
        <ol className={by}>
          {list.map((line) => (
            <li
              key={line.product}
              style={{
                "--share": line[by] / list[0][by],
                "--picture": `url(${JSON.stringify(line.image)})`,
                viewTransitionName: `seller-${line.product}`,
              }}
            >
              <Link to={line.Stock === null ? "/products" : `/product/${line.product}`}>
                <span className="sellerBar" aria-hidden="true">
                  <i />
                  <i />
                </span>
                <span className="sellerText">
                  <b>{large(line)}</b>
                  <span>
                    <strong>{line.name}</strong>
                    {small(line)}
                    <small className={line.Stock ? undefined : "redColor"}>
                      {line.Stock === null ? "No longer in the shop" : lastsText(line.Stock, line.sold)}
                    </small>
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
      ) : (
        <p>Nothing was sold in the last 30 days.</p>
      )}
    </section>
  );
};

export default BestSellers;
