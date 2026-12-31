import React from "react";
import { Rating } from "@mui/material";

const ReviewCard = ({ review }) => (
  <article className="reviewCard">
    <h3>{review.name || "Anonymous"}</h3>
    <Rating value={review.rating || 0} readOnly precision={0.5} size="small" />
    <p>{review.comment}</p>
    {review.answer && (
      <div className="shopAnswer">
        <b>QuickCart</b>
        <p>{review.answer}</p>
      </div>
    )}
  </article>
);

export default ReviewCard;
