import React, { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import axios from "../../axiosIn";
import { categoryLabel, offerPercent, rupees } from "../../utils/catalog";
import { count } from "../../utils/office";
import smoothly from "../../utils/smoothly";
import { saveTable } from "../../utils/table";
import useFetch from "../../utils/useFetch";
import useSend from "../../utils/useSend";
import ShopError from "../Home/ShopError";
import Loader from "../layout/Loader/Loader";
import MetaData from "../layout/MetaData";
import Photo from "../Product/Photo";
import Amount from "./Amount";
import OfficeNav from "./OfficeNav";
import "./ProductList.css";

const LISTS = [
  ["all", "All", () => true, "No products yet."],
  ["low", "Nearly gone", ({ Stock }) => Stock <= 5, "There's more than five of everything."],
  ["offer", "On offer", (product) => offerPercent(product) > 0, "Nothing is on offer. Choose some products and start one."],
  ["stage", "On the home page", ({ featured }) => featured, "Nothing is on the home page's stage."],
];
const SORTS = {
  new: ["Newest first", () => 0], // the way they come from the server
  stock: ["Fewest left first", (a, b) => a.Stock - b.Stock],
  high: ["Highest price first", (a, b) => b.price - a.price],
  low: ["Lowest price first", (a, b) => a.price - b.price],
  stars: ["Best rated first", (a, b) => b.ratings - a.ratings || b.numOfReviews - a.numOfReviews],
  name: ["By name", (a, b) => a.name.localeCompare(b.name)],
};
const AT_ONCE = 25;

const wordsOf = ({ name, brand, category, tags }) =>
  [name, brand, categoryLabel(category), category, ...(tags || [])].join(" ").toLowerCase();

const saveProducts = (products) =>
  saveTable("quickcart-products.csv", [
    ["Product", "Brand", "Category", "Price", "Price before the offer", "In stock", "Rating", "Reviews", "On the home page"],
    ...products.map((p) => [
      p.name, p.brand, categoryLabel(p.category), p.price, p.oldPrice, p.Stock, p.ratings, p.numOfReviews, p.featured ? "Yes" : "",
    ]),
  ]);

const Row = ({ product, chosen, onChoose, onChange }) => {
  const [send, busy] = useSend();
  const { _id, name, brand, category, price, oldPrice, Stock, images, featured, ratings, numOfReviews } = product;
  const offer = offerPercent(product);

  const set = async (body, done) => {
    const data = await send(() => axios.put(`/api/v1/admin/product/${_id}`, body), done);
    if (data) onChange(data.product);
    return data;
  };

  // More of it is added to what's there on the server, so something that's sold meanwhile isn't counted twice
  const setStock = async (next) => {
    if (next < Stock) return set({ Stock: next }, `${next} of ${name} left`);
    const data = await send(() => axios.put(`/api/v1/admin/product/${_id}/stock`, { add: next - Stock }), `${next} of ${name} on the shelf`);
    if (data) onChange({ ...product, Stock: data.Stock });
    return data;
  };

  return (
    <li className={chosen ? "chosen" : undefined} style={{ viewTransitionName: `product-${_id}` }}>
      <label className="stockPick">
        <input type="checkbox" checked={chosen} onChange={() => onChoose(_id)} aria-label={`Choose ${name}`} />
        <Photo src={images[0]?.url} small width="200" height="250" />
      </label>
      <p className="stockName">
        <Link to={`/admin/product/${_id}`}>{name}</Link>
        {[categoryLabel(category), brand].filter(Boolean).join(", ")}
        <small>{numOfReviews ? `${ratings} of 5 stars from ${count(numOfReviews, "review")}` : "No reviews yet"}</small>
      </p>
      <p className="stockPrice">
        <span className="stockTag">
          ₹<Amount value={price} max={99999999} label={`Price of ${name}`} onSave={(next) => set({ price: next }, `${name} costs ${rupees(next)} now`)} />
        </span>
        {offer > 0 && (
          <small>
            <s>{rupees(oldPrice)}</s> {offer}% off
          </small>
        )}
      </p>
      <p className={Stock <= 5 ? "stockLeft few" : "stockLeft"}>
        <Amount value={Stock} max={9999} whole steps label={`${name} in stock`} onSave={setStock} />
        <small>{Stock ? "in stock" : "Sold out"}</small>
      </p>
      <button
        type="button"
        className="stockStage"
        aria-pressed={Boolean(featured)}
        disabled={busy}
        onClick={() => set({ featured: !featured }, `${name} ${featured ? "left" : "is on"} the home page's stage`)}
      >
        Home page
      </button>
    </li>
  );
};

// What can be done with several products at once
const Together = ({ ids, onDone, onClear }) => {
  const [percent, setPercent] = useState("20");
  const [send, busy] = useSend();

  const offer = async (by, done) => {
    const data = await send(() => axios.put("/api/v1/admin/products/offer", { products: ids, percent: by }), done);
    if (data) onDone(data.products);
  };

  return (
    <form
      className="stockTogether"
      aria-label="Chosen products"
      onSubmit={(e) => {
        e.preventDefault();
        offer(Number(percent), `${percent}% off ${count(ids.length, "product")}`);
      }}
    >
      <div className="wrap">
        <b>{ids.length} chosen</b>
        <label>
          <input type="number" min="1" max="90" step="1" required value={percent} onChange={(e) => setPercent(e.target.value)} />% off
        </label>
        <button type="submit" className="btn light" disabled={busy}>
          Start the offer
        </button>
        <button type="button" className="plain" disabled={busy} onClick={() => offer(0, "Full price again")}>
          Back to full price
        </button>
        <button type="button" className="plain" onClick={onClear}>
          Choose none
        </button>
      </div>
    </form>
  );
};

const ProductList = () => {
  const { data, error, retry } = useFetch("/api/v1/admin/products");
  const [query, setQuery] = useSearchParams();
  const [changed, setChanged] = useState({});
  const [chosen, setChosen] = useState([]);
  const [shown, setShown] = useState(AT_ONCE);
  const [send, busy] = useSend();

  const list = LISTS.find(([name]) => name === query.get("show")) || LISTS[0];
  const sort = SORTS[query.get("sort")] ? query.get("sort") : "new";
  const find = query.get("find") || "";

  const all = useMemo(() => {
    const words = find.toLowerCase().split(/\s+/).filter(Boolean);
    return (data?.products || []).map((one) => ({ ...one, ...changed[one._id] })).filter((one) => words.every((word) => wordsOf(one).includes(word)));
  }, [data, changed, find]);
  const products = all.filter(list[2]).sort(SORTS[sort][1]);

  const go = (to) => {
    const next = { show: list[0], sort, find, ...to };
    const first = { show: "all", sort: "new", find: "" };
    setQuery(Object.fromEntries(Object.entries(next).filter(([key, value]) => value !== first[key])), { replace: true });
    setShown(AT_ONCE);
  };

  const put = (products) =>
    setChanged((before) => ({ ...before, ...Object.fromEntries(products.map((one) => [one._id, { ...before[one._id], ...one }])) }));
  const choose = (id) => setChosen(chosen.includes(id) ? chosen.filter((one) => one !== id) : [...chosen, id]);
  const everything = products.length > 0 && products.every(({ _id }) => chosen.includes(_id));
  const chooseAll = () => {
    const others = chosen.filter((id) => !products.some(({ _id }) => _id === id));
    setChosen(everything ? others : [...others, ...products.map(({ _id }) => _id)]);
  };

  const addSamples = async () => {
    const added = await send(() => axios.post("/api/v1/admin/products/samples"));
    if (added) retry();
  };

  return (
    <div className="stockPage">
      <MetaData title="Products | Back office" />
      <OfficeNav />
      <h1 className="stockTitle">
        <picture>
          <source media="(max-width: 700px)" srcSet="/shop/office/products-phone.webp" />
          <img src="/shop/office/products.webp" alt="Products" />
        </picture>
      </h1>

      {error && <ShopError onRetry={retry} />}
      {!error && !data && <Loader />}
      {data && (
        <div className="wrap">
          <div className="stockBar">
            <div className="officeLists" role="group" aria-label="Which products">
              {LISTS.map(([name, label, fits]) => (
                <button key={name} type="button" aria-pressed={name === list[0]} onClick={() => smoothly(() => go({ show: name }))}>
                  {label} <b>{all.filter(fits).length}</b>
                </button>
              ))}
            </div>
            <Link to="/admin/product" className="btn">
              New product
            </Link>
          </div>
          <div className="stockBar">
            <label className="stockAll">
              <input
                type="checkbox"
                checked={everything}
                disabled={!products.length}
                onChange={chooseAll}
              />
              Choose all {products.length}
            </label>
            <input
              type="search"
              className="officeFind"
              value={find}
              onChange={(e) => go({ find: e.target.value })}
              placeholder="Name, brand or kind"
              aria-label="Find a product"
            />
            <select value={sort} onChange={({ target: { value } }) => smoothly(() => go({ sort: value }))} aria-label="Order of the list">
              {Object.entries(SORTS).map(([key, [label]]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          {products.length ? (
            <ul className="stockRows">
              {products.slice(0, shown).map((product) => (
                <Row
                  key={product._id}
                  product={product}
                  chosen={chosen.includes(product._id)}
                  onChoose={choose}
                  onChange={(next) => put([next])}
                />
              ))}
            </ul>
          ) : (
            <p className="stockNone">{find ? `No product here fits “${find}”.` : list[3]}</p>
          )}

          <div className="officeFoot">
            {products.length > shown && (
              <button type="button" className="btn" onClick={() => setShown(shown + AT_ONCE)}>
                Show more
              </button>
            )}
            {products.length > 0 && (
              <button type="button" className="btn quiet" onClick={() => saveProducts(products)}>
                Save this list for Excel
              </button>
            )}
            <button type="button" className="btn quiet" disabled={busy} onClick={addSamples}>
              Add the sample products
            </button>
          </div>
        </div>
      )}
      {chosen.length > 0 && (
        <Together
          ids={chosen}
          onDone={(products) => {
            put(products);
            setChosen([]);
          }}
          onClear={() => setChosen([])}
        />
      )}
    </div>
  );
};

export default ProductList;
