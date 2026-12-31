import React, { useState } from "react";
import { Link } from "react-router-dom";
import axios from "../../axiosIn";
import { categoryLabel } from "../../utils/catalog";
import { count, dateText } from "../../utils/office";
import smoothly from "../../utils/smoothly";
import useAddress from "../../utils/useAddress";
import useFetch from "../../utils/useFetch";
import useSend from "../../utils/useSend";
import ShopError from "../Home/ShopError";
import Loader from "../layout/Loader/Loader";
import MetaData from "../layout/MetaData";
import Photo from "../Product/Photo";
import AskTwice from "./AskTwice";
import OfficeNav from "./OfficeNav";
import OfficeTitle from "./OfficeTitle";
import "./ReviewList.css";

const AT_ONCE = 20;
const FIRST = { show: "all", stars: "", find: "" };
const STARS = [5, 4, 3, 2, 1];
const LIT = { "--lit": "url(/shop/office/reviews-lit.webp)", "--litPhone": "url(/shop/office/reviews-phone-lit.webp)" };
const MOUTHS = { 5: "M7 13.6q5 6 10 0", 4: "M7.4 14.6q4.6 3 9.2 0", 3: "M7.6 15.6h8.8", 2: "M7.6 16.8q4.4-3 8.8 0", 1: "M7.4 17.6q4.6-5.6 9.2 0" };

// Unhappy ones wait for an answer. Happy ones don't need one.
const LISTS = [
  ["all", "All", () => true],
  ["wait", "Waiting for an answer", ({ answer, rating }) => !answer && rating <= 3],
  ["done", "Answered", ({ answer }) => Boolean(answer)],
];

const firstName = (name) => name.trim().split(/\s+/)[0];
const starts = (name, rating) =>
  rating > 3
    ? [`Thank you, ${name}! We're glad you like it.`, `Thank you, ${name}. Enjoy it!`]
    : [`Sorry about that, ${name}. Write to us and we'll put it right.`, `Thank you for telling us, ${name}. We'll look into it.`];

const Face = ({ stars }) => (
  <svg className={`face stars${stars}`} viewBox="0 0 24 24" role="img" aria-label={`${stars} of 5 stars`}>
    <circle cx="12" cy="12" r="12" />
    <path d={`M8.6 7.4v2.6M15.4 7.4v2.6${MOUTHS[stars]}`} />
  </svg>
);

// The shop's answer, being written. For a new one there are two ways to start.
const Answer = ({ name, rating, answer = "", busy, onSave, onClose }) => {
  const [text, setText] = useState(answer);

  return (
    <form
      className="saidForm"
      onSubmit={(e) => {
        e.preventDefault();
        onSave(text.trim());
      }}
    >
      <textarea
        autoFocus
        required
        rows="3"
        maxLength="600"
        aria-label={`Your answer to ${name}`}
        placeholder="Everybody can read it, under the review."
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      {!text && (
        <p>
          {starts(name, rating).map((start) => (
            <button key={start} type="button" className="btn quiet" onClick={() => setText(start)}>
              {start}
            </button>
          ))}
        </p>
      )}
      <p>
        <button type="submit" className="btn" disabled={busy || text.trim() === answer}>
          Put it under the review
        </button>
        <button type="button" className="plain" onClick={onClose}>
          Close
        </button>
        {answer && (
          <button type="button" className="plain" disabled={busy} onClick={() => onSave("")}>
            Take the answer away
          </button>
        )}
      </p>
    </form>
  );
};

const Said = ({ review, onChange, onGone }) => {
  const { _id, rating, comment, createdAt, answer, answeredAt, product } = review;
  const [writing, setWriting] = useState(false);
  const [send, busy] = useSend();
  const name = firstName(review.name);

  const save = async (text) => {
    const done = text ? "Your answer is under the review now" : "The answer is gone";
    const data = await send(() => axios.put(`/api/v1/admin/reviews/${product._id}/${_id}`, { answer: text }), done);
    if (!data) return;
    onChange({ answer: data.answer, answeredAt: data.answeredAt });
    setWriting(false);
  };
  const remove = async () => {
    const data = await send(() => axios.delete(`/api/v1/reviews?productId=${product._id}&id=${_id}`), `${name}'s review is deleted`);
    if (data) onGone();
  };

  return (
    <li style={{ viewTransitionName: `said-${_id}` }}>
      <Face stars={rating} />
      <div>
        <blockquote>{comment}</blockquote>
        <p>
          <b>{review.name}</b>
          {createdAt && `, ${dateText(createdAt)}`}
        </p>
        {answer && !writing && (
          <div className="saidAnswer">
            <b>The shop, {dateText(answeredAt)}</b>
            <p>{answer}</p>
          </div>
        )}
        {writing ? (
          <Answer name={name} rating={rating} answer={answer} busy={busy} onSave={save} onClose={() => setWriting(false)} />
        ) : (
          <div className="saidDo">
            <button type="button" className="plain" onClick={() => setWriting(true)}>
              {answer ? "Change the answer" : `Answer ${name}`}
            </button>
            <AskTwice className="plain" question="Really delete it?" busy={busy} onYes={remove}>
              Delete the review
            </AskTwice>
          </div>
        )}
      </div>
      <Link to={`/product/${product._id}`}>
        <Photo src={product.images[0]?.url} small width="200" height="250" loading="lazy" />
        {product.name}
      </Link>
    </li>
  );
};

const ReviewList = () => {
  const { data, error, retry } = useFetch("/api/v1/admin/reviews");
  const [{ show, stars, find }, go] = useAddress(FIRST);
  const [changed, setChanged] = useState({}); // null for one that's deleted
  const [shown, setShown] = useState(AT_ONCE);

  const all = (data?.reviews || []).filter(({ _id }) => changed[_id] !== null).map((one) => ({ ...one, ...changed[one._id] }));
  const words = find.toLowerCase().split(/\s+/).filter(Boolean);
  const text = ({ name, comment, answer, product }) => [name, comment, answer, product.name, categoryLabel(product.category)].join(" ").toLowerCase();
  const found = all.filter((one) => words.every((word) => text(one).includes(word)));
  const list = LISTS.find(([key]) => key === show) || LISTS[0];
  const reviews = found.filter(list[2]).filter(({ rating }) => !stars || rating === Number(stars));
  if (list[0] === "wait") reviews.sort((a, b) => a.rating - b.rating); // the unhappiest first

  const many = (rating) => all.filter((one) => one.rating === rating).length;
  const average = all.reduce((sum, { rating }) => sum + rating, 0) / all.length;
  const change = (to) => {
    go(to);
    setShown(AT_ONCE);
  };

  return (
    <div>
      <MetaData title="Reviews | Back office" />
      <OfficeNav />
      <div className="happy" style={LIT}>
        <OfficeTitle picture="reviews" sizes={[[2400, 640], [1080, 968]]}>
          Reviews
        </OfficeTitle>
        {data && (
          <>
            <p className="happyDisplay" aria-live="polite">
              {!all.length ? "Nothing yet" : stars ? `${stars} ${stars === "1" ? "star" : "stars"}: ${many(Number(stars))} of ${all.length}` : `${average.toFixed(1)} of 5, from ${count(all.length, "review")}`}
            </p>
            <div role="group" aria-label="Only the reviews with">
              {STARS.map((one, i) => (
                <button
                  key={one}
                  type="button"
                  style={{ "--at": i }}
                  aria-label={`${count(one, "star")}: ${count(many(one), "review")}`}
                  aria-pressed={String(one) === stars}
                  onClick={() => smoothly(() => change({ stars: String(one) === stars ? "" : String(one) }))}
                >
                  <i />
                  <b>{many(one)}</b>
                </button>
              ))}
            </div>
          </>
        )}
      </div>

      {error && <ShopError onRetry={retry} />}
      {!error && !data && <Loader />}
      {data && (
        <div className="wrap">
          <div className="officeBar">
            <div className="officeLists" role="group" aria-label="Which reviews">
              {LISTS.map(([key, label, fits]) => (
                <button key={key} type="button" aria-pressed={key === list[0]} onClick={() => smoothly(() => change({ show: key }))}>
                  {label} <b>{found.filter(fits).length}</b>
                </button>
              ))}
            </div>
            <input
              type="search"
              className="officeFind"
              value={find}
              onChange={(e) => change({ find: e.target.value })}
              placeholder="Word, name or product"
              aria-label="Find a review"
            />
          </div>
          {reviews.length > 0 ? (
            <ul className="said">
              {reviews.slice(0, shown).map((review) => (
                <Said
                  key={review._id}
                  review={review}
                  onChange={(next) => setChanged((now) => ({ ...now, [review._id]: { ...now[review._id], ...next } }))}
                  onGone={() => smoothly(() => setChanged((now) => ({ ...now, [review._id]: null })))}
                />
              ))}
            </ul>
          ) : (
            <p className="officeNone">
              {!all.length
                ? "Nobody has written a review yet. Everybody who's signed in can, on a product's page."
                : list[0] === "wait" && !stars && !find
                  ? "Nobody is waiting for an answer."
                  : "No review fits that."}
            </p>
          )}
          {reviews.length > shown && (
            <div className="officeFoot">
              <button type="button" className="btn quiet" onClick={() => setShown(shown + AT_ONCE)}>
                Show more
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ReviewList;
