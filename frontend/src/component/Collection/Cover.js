import React from "react";
import Photo from "../Product/Photo";

// Up to four of a collection's products, arranged like things laid out on a table
const Cover = ({ pictures }) => (
  <div className={`cover of${pictures.length}`} aria-hidden="true">
    {pictures.map(({ _id, image }) => (
      <Photo
        key={_id}
        className={image?.cutout ? "" : "framed"}
        src={image?.url}
        loading="lazy"
        width="800"
        height="800"
      />
    ))}
  </div>
);

export default Cover;
