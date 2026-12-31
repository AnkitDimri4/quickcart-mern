import React from "react";
import { isPale } from "../../utils/catalog";
import Photo from "../Product/Photo";
import scene from "../Home/street.json";
import "./Collections.css";

export const HANGING = 5; // how many photos hang in a window
const WALLS = { "--walls": "url(/shop/street/any-paint.webp)" };

// Five of the sample collections were photographed in their window, with their things
export const photographed = (slug) => scene.slugs.includes(slug);

// The name on the glass: smaller when it's long, and dark on a pale wall
export const nameFit = (name) => Math.max(0.5, Math.min(1, 22 / name.length));
export const nameLook = (slug, accent) => (!photographed(slug) && isPale(accent) ? "windowName ink" : "windowName");

// A collection's shop window. If it wasn't photographed, it's painted in the collection's colour, and photos of its first
// things hang in it. With `light` the light inside can be off: true or false.
const WindowPicture = ({ collection: { slug, accent, cover = [] }, light }) => {
  const ours = photographed(slug);
  const hung = ours ? [] : cover.slice(0, HANGING);

  return (
    <div className={`windowPicture${light === undefined ? "" : light ? " lit" : " unlit"}`}>
      <div className={`windowSet of${hung.length}`} style={{ "--paint": accent, ...WALLS }}>
        <img src={`/shop/street/${ours ? scene.slugs.indexOf(slug) : "any"}-still.webp`} alt="" width="1824" height="960" loading="lazy" />
        {!ours && <i />}
        {hung.map(({ _id, image }) => (
          <span key={_id}>
            <Photo src={image?.url} loading="lazy" width="880" height="1100" />
          </span>
        ))}
      </div>
    </div>
  );
};

export default WindowPicture;
