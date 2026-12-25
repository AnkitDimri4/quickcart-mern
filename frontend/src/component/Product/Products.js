import React, { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import Pagination from "react-js-pagination";
import { Slider } from "@mui/material";
import TuneIcon from "@mui/icons-material/Tune";
import { getProduct } from "../../actions/productAction";
import { CATEGORIES, categoryLabel, edgeOf, rupees } from "../../utils/catalog";
import useFetch from "../../utils/useFetch";
import MetaData from "../layout/MetaData";
import ProductCard from "../Home/ProductCard";
import ProductGhosts from "../Home/ProductGhosts";
import ShopError from "../Home/ShopError";
import KindTabs from "./KindTabs";
import NextDoor from "./NextDoor";
import { isLarge } from "./mosaic";
import Title from "../layout/Title";
import "./Products.css";

const MAX_PRICE = 100000; // the slider's end, which means "and above"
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
  const kinds = CATEGORIES.map((kind) => ({ ...kind, ...stocked?.kinds.find((at) => at.category === kind.value) }))
    .filter(({ value, count }) => !stocked || count || value === category)
    .map(({ example, ...kind }) => ({ ...kind, photo: example?.images[0]?.url }));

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

  // A search shows plain rows. A section has a large first photo and ends with the way to the next.
  const mosaic = !keyword;
  const inSection = stocked && category && kinds.find(({ value }) => value === category);
  const next = inSection && kinds[(kinds.indexOf(inSection) + 1) % kinds.length];
  const windows = !category && { to: "/collections", line: "That's everything", name: "In the windows" };
  const sign = next ? { to: `/products?category=${next.value}`, line: "Next door", name: next.label } : windows;
  const lastPage = page * resultPerPage >= filteredProductsCount;

  const title = keyword ? `Results for "${keyword}"` : category ? categoryLabel(category) : "Everything";

  return (
    <div className="wrap shopPage">
      <MetaData title={`${title} | QuickCart`} />

      <div className="shopHead">
        <Title edge={edgeOf(category)} tag={loading || error ? null : [filteredProductsCount, "thing"]}>{title}</Title>
        <p className="srOnly" aria-live="polite">
          {loading || error ? " " : `${filteredProductsCount} thing${filteredProductsCount === 1 ? "" : "s"}`}
        </p>
        <div className="filterTools">
          <button type="button" aria-pressed={offers} onClick={() => choose("offers", offers ? "" : "1")}>
            On offer
          </button>
          <button
            type="button"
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

      <KindTabs kinds={kinds} chosen={category} onChoose={(value) => choose("category", value)} />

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
              step={1000}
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
        <ProductGhosts mosaic={mosaic} count={mosaic ? inSection?.count || 13 : 8} />
      ) : products.length > 0 ? (
        <div className={mosaic ? "products mosaic" : "products"}>
          {products.map((product, i) => (
            <ProductCard key={product._id} product={product} large={mosaic && isLarge(i, products.length)} />
          ))}
          {mosaic && lastPage && sign && (
            <NextDoor {...sign} count={products.length} large={isLarge(0, products.length)} />
          )}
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
