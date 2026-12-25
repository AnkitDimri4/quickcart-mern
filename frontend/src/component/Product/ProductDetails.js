import React, { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { Dialog, DialogActions, DialogContent, DialogTitle, Button, Rating } from "@mui/material";
import { toast } from "react-toastify";
import { clearErrors, getProductDetails, newReview } from "../../actions/productAction";
import { NEW_REVIEW_RESET } from "../../constants/productConstants";
import { categoryLabel, offerPercent, rupees } from "../../utils/catalog";
import useAddToCart from "../../utils/useAddToCart";
import useFetch from "../../utils/useFetch";
import ShopError from "../Home/ShopError";
import Loader from "../layout/Loader/Loader";
import MetaData from "../layout/MetaData";
import WindowPicture from "../Collection/WindowPicture";
import MoreLikeThis from "./MoreLikeThis";
import ProductPicture from "./ProductPicture";
import ReviewCard from "./ReviewCard";
import SaveButton from "./SaveButton";
import Turn from "./Turn";
import "./ProductDetails.css";

const ProductDetails = () => {
  const dispatch = useDispatch();
  const { id } = useParams();
  const [params, setParams] = useSearchParams();
  const addToCart = useAddToCart();

  const { product, loading, error } = useSelector((state) => state.productDetails);
  const { success, error: reviewError } = useSelector((state) => state.newReview);
  const { isAuthenticated } = useSelector((state) => state.user);
  const { data: picked } = useFetch("/api/v1/collections");

  const [quantity, setQuantity] = useState(1);
  const [size, setSize] = useState("");
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");

  useEffect(() => {
    setQuantity(1);
    setSize("");
    dispatch(getProductDetails(id));
  }, [dispatch, id]);

  useEffect(() => {
    if (reviewError) {
      toast.error(reviewError);
      dispatch(clearErrors());
    }
    if (success) {
      toast.success("Thanks, your review is up");
      dispatch({ type: NEW_REVIEW_RESET });
      dispatch(getProductDetails(id));
    }
  }, [dispatch, id, reviewError, success]);

  const ready = !loading && product?._id === id;

  const submitReview = () => {
    if (!rating || !comment.trim()) {
      toast.error("Please choose a rating and write a comment");
      return;
    }
    const form = new FormData();
    form.set("rating", rating);
    form.set("comment", comment);
    form.set("productId", id);
    dispatch(newReview(form));
    setOpen(false);
    setRating(0);
    setComment("");
  };

  if (error) {
    return (
      <div className="wrap">
        <ShopError onRetry={() => dispatch(getProductDetails(id))} />
      </div>
    );
  }
  if (!ready) return <Loader />;

  const { images = [], highlights = [], specs = [], sizes = [], colors = [], reviews = [], Stock, turn } = product;
  const soldOut = Stock < 1;
  const offer = offerPercent(product);

  // The colour is part of the address, so a link opens on the right one. Each colour has its
  // own run of photos, up to where the next one starts.
  const colorAt = Math.max(0, colors.findIndex(({ name }) => name === params.get("colour")));
  const color = colors[colorAt];
  const first = color?.picture || 0;
  const after = colors.map((item) => item.picture).filter((at) => at > first);
  const views = images.slice(first, after.length ? Math.min(...after) : undefined);

  // Only one colour is photographed all the way round: the one its folder is named after
  const canTurn = turn?.frames > 0 && (colors.length < 2 || views[0]?.url.includes(turn.folder.split("/").pop()));
  const shopWindow = picked?.collections.find(({ cover }) => cover.some(({ _id }) => _id === id));

  const add = () => {
    if (sizes.length > 0 && !size) return toast.info("Please choose a size first");
    return addToCart(product, quantity, { size, color: color?.name });
  };

  return (
    <div className="detailsPage">
      <MetaData title={`${product.name} | QuickCart`} />

      <div className="productTop">
        <div className="thingPhotos" role="group" aria-label="Photos">
          {(views.length ? views : [null]).map((view, i) =>
            i === 0 && canTurn ? (
              <Turn key={turn.folder} folder={turn.folder} frames={turn.frames} still={view.url} name={product.name} />
            ) : (
              <ProductPicture
                key={view?.url || "none"}
                product={product}
                index={first + i}
                alt={i === 0 ? `${product.name}${color ? ` in ${color.name.toLowerCase()}` : ""}` : ""}
              />
            )
          )}
        </div>

        <div className="thingInfo">
          <Link to={`/products?category=${product.category}`} className="backLink">
            All {categoryLabel(product.category).toLowerCase()}
          </Link>
          <h1>{product.name}</h1>
          <p className="thingBy">
            {product.brand && <span>{product.brand}</span>}
            {product.numOfReviews > 0 && (
              <a href="#reviews">
                <Rating value={product.ratings} readOnly precision={0.5} size="small" />
                {product.ratings.toFixed(1)} from {product.numOfReviews} review{product.numOfReviews === 1 ? "" : "s"}
              </a>
            )}
          </p>
          <p className="thingPrice">
            <span className="priceTag">
              {rupees(product.price)}
              {offer > 0 && <s>{rupees(product.oldPrice)}</s>}
            </span>
            {soldOut ? "Sold out" : Stock <= 5 ? `Only ${Stock} left` : "In stock"}
            {offer > 0 && `, ${offer}% off`}
          </p>
          <p className="thingText">{product.description}</p>

          {colors.length > 1 && (
            <fieldset className="options">
              <legend>Colour</legend>
              {colors.map(({ name, hex }, i) => (
                <label key={name}>
                  <input
                    type="radio"
                    name="colour"
                    value={name}
                    checked={i === colorAt}
                    onChange={() => setParams({ colour: name }, { replace: true })}
                  />
                  <span>
                    <i style={{ background: hex }} />
                    {name}
                  </span>
                </label>
              ))}
            </fieldset>
          )}
          {sizes.length > 0 && (
            <fieldset className="options">
              <legend>Size</legend>
              {sizes.map((option) => (
                <label key={option}>
                  <input
                    type="radio"
                    name="size"
                    value={option}
                    checked={size === option}
                    onChange={() => setSize(option)}
                  />
                  <span>{option}</span>
                </label>
              ))}
            </fieldset>
          )}

          <div className="buy">
            <div className="stepper">
              <button
                type="button"
                aria-label="One fewer"
                disabled={quantity <= 1}
                onClick={() => setQuantity(quantity - 1)}
              >
                −
              </button>
              <output aria-label="Quantity">{quantity}</output>
              <button
                type="button"
                aria-label="One more"
                disabled={quantity >= Stock}
                onClick={() => setQuantity(quantity + 1)}
              >
                +
              </button>
            </div>
            <button type="button" className="btn" disabled={soldOut} onClick={add}>
              {soldOut ? "Sold out" : "Add to cart"}
            </button>
            <SaveButton product={product} />
          </div>

          {highlights.length > 0 && (
            <ul className="highlights">
              {highlights.map((highlight) => (
                <li key={highlight}>{highlight}</li>
              ))}
            </ul>
          )}
          {specs.length > 0 && (
            <dl className="specs">
              {specs.map(({ label, value }) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          )}
          {shopWindow && (
            <Link to={`/collections/${shopWindow.slug}`} className="inWindow">
              <WindowPicture collection={shopWindow} />
              <span>
                It&rsquo;s in the window
                <b>{shopWindow.name}</b>
              </span>
            </Link>
          )}
        </div>
      </div>

      <section id="reviews" className="wrap reviewsSection">
        <div className="reviewsHead">
          <h2>Reviews</h2>
          {isAuthenticated ? (
            <button type="button" className="btn quiet" onClick={() => setOpen(true)}>
              Write a review
            </button>
          ) : (
            <Link to={`/login?redirect=/product/${id}`} className="btn quiet">
              Sign in to review
            </Link>
          )}
        </div>
        {reviews.length > 0 ? (
          <div className="reviews">
            {reviews.map((review) => (
              <ReviewCard key={review._id} review={review} />
            ))}
          </div>
        ) : (
          <p className="noReviews">No reviews yet. Yours could be the first.</p>
        )}
      </section>

      <MoreLikeThis product={product} />

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="xs">
        <DialogTitle>Review {product.name}</DialogTitle>
        <DialogContent className="reviewForm">
          <Rating
            aria-label="Your rating"
            size="large"
            value={rating}
            onChange={(e, value) => setRating(value || 0)}
          />
          <textarea
            rows="5"
            maxLength="1000"
            placeholder="What was good, and what wasn't?"
            aria-label="Your review"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button color="inherit" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button variant="contained" onClick={submitReview}>
            Post review
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default ProductDetails;
