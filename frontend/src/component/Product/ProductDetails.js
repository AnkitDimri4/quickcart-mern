import React, { useCallback, useEffect, useRef, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Link, useParams } from "react-router-dom";
import { Dialog, DialogActions, DialogContent, DialogTitle, Button, Rating } from "@mui/material";
import { toast } from "react-toastify";
import { clearErrors, getProductDetails, newReview } from "../../actions/productAction";
import { NEW_REVIEW_RESET } from "../../constants/productConstants";
import { categoryLabel, rupees } from "../../utils/catalog";
import useAddToCart from "../../utils/useAddToCart";
import useScrollProgress from "../../utils/useScrollProgress";
import ShopError from "../Home/ShopError";
import Loader from "../layout/Loader/Loader";
import MetaData from "../layout/MetaData";
import MoreLikeThis from "./MoreLikeThis";
import Photo from "./Photo";
import ReviewCard from "./ReviewCard";
import "./ProductDetails.css";

const ProductDetails = () => {
  const dispatch = useDispatch();
  const { id } = useParams();
  const addToCart = useAddToCart();

  const { product, loading, error } = useSelector((state) => state.productDetails);
  const { success, error: reviewError } = useSelector((state) => state.newReview);
  const { isAuthenticated } = useSelector((state) => state.user);

  const [quantity, setQuantity] = useState(1);
  const [size, setSize] = useState("");
  const [picture, setPicture] = useState(0);
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");

  useEffect(() => {
    setQuantity(1);
    setSize("");
    setPicture(0);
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
  const stage = useRef(null);
  const slide = useCallback((progress) => stage.current?.style.setProperty("--go", progress.toFixed(4)), []);
  useScrollProgress(stage, slide, ready);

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

  // The product leans towards the pointer, and its name slides past as the page scrolls
  const lean = (e) => {
    if (e.pointerType !== "mouse") return;
    const box = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--x", ((e.clientX - box.left) / box.width - 0.5).toFixed(3));
    e.currentTarget.style.setProperty("--y", ((e.clientY - box.top) / box.height - 0.5).toFixed(3));
  };
  const rest = (e) => {
    e.currentTarget.style.setProperty("--x", 0);
    e.currentTarget.style.setProperty("--y", 0);
  };

  if (error) {
    return (
      <div className="wrap homeSection">
        <ShopError onRetry={() => dispatch(getProductDetails(id))} />
      </div>
    );
  }
  if (!ready) return <Loader />;

  const { images = [], highlights = [], specs = [], sizes = [], reviews = [], Stock } = product;
  const soldOut = Stock < 1;

  const add = () => {
    if (sizes.length > 0 && !size) return toast.info("Please choose a size first");
    return addToCart(product, quantity, size);
  };

  return (
    <div className="detailsPage">
      <MetaData title={`${product.name} | QuickCart`} />

      <section
        ref={stage}
        className="showcase"
        style={{ "--accent": product.accent || "#4a7dff" }}
        onPointerMove={lean}
        onPointerLeave={rest}
      >
        <span className="showcaseWord" aria-hidden="true">
          {product.name}
        </span>
        <Link to={`/products?category=${product.category}`} className="backLink wrap">
          All {categoryLabel(product.category).toLowerCase()}
        </Link>
        <Photo
          key={picture}
          className={images[picture]?.cutout ? "showcaseImg" : "showcaseImg framed"}
          src={images[picture]?.url}
          alt={product.name}
          width="800"
          height="800"
        />
        <div className="wrap showcaseFoot">
          <div>
            {product.brand && <p>{product.brand}</p>}
            <h1>{product.name}</h1>
          </div>
          <div className="buy">
            {sizes.length > 0 && (
              <fieldset className="sizes">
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
            <div>
              <p className="buyPrice">{rupees(product.price)}</p>
              <p>{soldOut ? "Sold out" : Stock <= 5 ? `Only ${Stock} left` : "In stock"}</p>
            </div>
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
            <button
              type="button"
              className="btn light"
              disabled={soldOut}
              onClick={add}
            >
              {soldOut ? "Sold out" : "Add to cart"}
            </button>
          </div>
        </div>
      </section>

      {images.length > 1 && (
        <div className="wrap galleryRail" role="group" aria-label="Pictures">
          {images.map((image, i) => (
            <button
              key={image._id || image.url}
              type="button"
              aria-label={`Picture ${i + 1}`}
              aria-pressed={i === picture}
              onClick={() => setPicture(i)}
            >
              <Photo src={image.url} />
            </button>
          ))}
        </div>
      )}

      <div className="wrap details">
        <div>
          <p className="infoText">{product.description}</p>
          {product.numOfReviews > 0 && (
            <a href="#reviews" className="infoRating">
              <Rating value={product.ratings} readOnly precision={0.5} />
              {product.ratings} from {product.numOfReviews} review{product.numOfReviews === 1 ? "" : "s"}
            </a>
          )}
          {highlights.length > 0 && (
            <ul className="highlights">
              {highlights.map((highlight) => (
                <li key={highlight}>{highlight}</li>
              ))}
            </ul>
          )}
        </div>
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
