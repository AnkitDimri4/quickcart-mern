import React from "react";
import Photo from "../Product/Photo";
import scene from "../Home/street.json";
import "./Collections.css";

// A collection's shop window. The five sample ones are photographed. Any other shows its first things.
const WindowPicture = ({ collection: { slug, cover = [] } }) => {
  const at = scene.slugs.indexOf(slug);
  if (at >= 0) {
    return <img className="windowPicture" src={`/shop/street/${at}-still.webp`} alt="" width="1824" height="960" loading="lazy" />;
  }
  return (
    <div className="windowPicture ofThings">
      {cover.slice(0, 4).map(({ _id, image }) => (
        <Photo key={_id} src={image?.url} loading="lazy" width="960" height="1200" />
      ))}
    </div>
  );
};

export default WindowPicture;
