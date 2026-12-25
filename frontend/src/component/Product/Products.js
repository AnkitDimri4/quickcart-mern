import React, { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import Pagination from "react-js-pagination";
import { Slider } from "@mui/material";
import TuneIcon from "@mui/icons-material/Tune";
import { getProduct } from "../../actions/productAction";
import { CATEGORIES, categoryLabel, rupees } from "../../utils/catalog";
import useFetch from "../../utils/useFetch";
import MetaData from "../layout/MetaData";
import ProductCard from "../Home/ProductCard";
import ProductGhosts from "../Home/ProductGhosts";
import ShopError from "../Home/ShopError";
import "./Products.css";

const MAX_PRICE = 50000; // the slider's end, which means "and above"
const ANY_PRICE = [0, MAX_PRICE];

const Products = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { keyword = "" } = useParams();
  const [params, setParams] = useSearchParams();
  const category = params.get("category") || "";
  const sort = params.get("sort") || "featured";
  const offers = params.get("offers") === "1";

  const [page, setPage] = useState(1);
  const [slider, setSlider] = useState(ANY_PRICE); // moves with the handle
  const [price, setPrice] = useState(ANY_PRICE); // set when it's let go, so each drag asks once
  const [rating, setRating] = useState(0);
  const [showFilters, setShowFilters] = useState(false);

  // Only the kinds the shop has something of. Until that's known, all of them.
  const { data: stocked } = useFetch("/api/v1/kinds");
  const kinds = CATEGORIES.filter(
    ({ value }) => !stocked || value === category || stocked.kinds.some((kind) => kind.category === value)
  );

  const { products = [], loading, error, resultPerPage, filteredProductsCount } = useSelector(
    (state) => state.products
  );

  const load = () =>
    dispatch(
      getProduct(keyword, page, [price[0], price[1] === MAX_PRICE ? "" : price[1]], category, rating, sort, offers)
    );

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => void load(), [dispatch, keyword, page, price, category, rating, sort, offers]);
  useEffect(() => setPage(1), [keyword, category, sort, price, rating, offers]);

  const choose = (name, value) => {
    const next = new URLSearchParams(params);
    value ? next.set(name, value) : next.delete(name);
    setParams(next);
  };

  const clear = () => {
    setSlider(ANY_PRICE);
    setPrice(ANY_PRICE);
    setRating(0);
    navigate("/products");
  };

  const title = keyword ? `Results for "${keyword}"` : category ? categoryLabel(category) : "Everything";

  return (
    <div className="wrap shopPage">
      <MetaData title={`${title} | QuickCart`} />

      <div className="shopHead">
        <h1 className="shopTitle">{title}</h1>
        <p aria-live="polite">
          {loading || error ? " " : `${filteredProductsCount} thing${filteredProductsCount === 1 ? "" : "s"}`}
        </p>
      </div>

      <div className="filterBar">
        <div className="chips" role="group" aria-label="Kind of product">
          <button type="button" aria-pressed={!category} onClick={() => choose("category", "")}>
            Everything
          </button>
          {kinds.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              aria-pressed={category === value}
              onClick={() => choose("category", value)}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="filterTools">
          <button
            type="button"
            className="filterToggle"
            aria-pressed={offers}
            onClick={() => choose("offers", offers ? "" : "1")}
          >
            On offer
          </button>
          <button
            type="button"
            className="filterToggle"
            aria-expanded={showFilters}
            aria-controls="filters"
            onClick={() => setShowFilters(!showFilters)}
          >
            <TuneIcon fontSize="small" /> Filters
          </button>
          <select aria-label="Sort by" value={sort} onChange={(e) => choose("sort", e.target.value)}>
            <option value="featured">Featured</option>
            <option value="newest">Newest</option>
            <option value="price-low">Price, low to high</option>
            <option value="price-high">Price, high to low</option>
            <option value="rating">Best rated</option>
          </select>
        </div>
      </div>

      {showFilters && (
        <div id="filters" className="filters panel">
          <div>
            <p id="priceLabel">Price</p>
            <Slider
              value={slider}
              onChange={(e, value) => setSlider(value)}
              onChangeCommitted={(e, value) => setPrice(value)}
              min={0}
              max={MAX_PRICE}
              step={500}
              aria-labelledby="priceLabel"
              getAriaValueText={rupees}
            />
            <span>
              {rupees(slider[0])} to {rupees(slider[1])}
              {slider[1] === MAX_PRICE && " and above"}
            </span>
          </div>
          <div>
            <p id="ratingLabel">Lowest rating</p>
            <Slider
              value={rating}
              onChange={(e, value) => setRating(value)}
              min={0}
              max={5}
              marks
              aria-labelledby="ratingLabel"
            />
            <span>{rating ? `${rating} stars and up` : "Any rating"}</span>
          </div>
          <button type="button" className="btn quiet" onClick={clear}>
            Clear filters
          </button>
        </div>
      )}

      {error ? (
        <ShopError onRetry={load} />
      ) : loading ? (
        <ProductGhosts />
      ) : products.length > 0 ? (
        <div className="products">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      ) : (
        <div className="notice panel">
          <h2>Nothing matches</h2>
          <p>Try a wider price range, or look through everything.</p>
          <button type="button" className="btn" onClick={clear}>
            Show all products
          </button>
        </div>
      )}

      {!loading && !error && resultPerPage < filteredProductsCount && (
        <Pagination
          activePage={page}
          itemsCountPerPage={resultPerPage}
          totalItemsCount={filteredProductsCount}
          onChange={(next) => {
            setPage(next);
            window.scrollTo(0, 0);
          }}
          innerClass="pages"
          hideFirstLastPages
          prevPageText="Previous"
          nextPageText="Next"
          activeClass="current"
        />
      )}
    </div>
  );
};

export default Products;
