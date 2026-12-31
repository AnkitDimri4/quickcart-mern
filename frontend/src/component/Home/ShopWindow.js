import React from "react";
import scene from "./street.json";
import "./Street.css";

// One window of the shop, built from flat pictures standing at their real depth.
// Its floor and side walls lie and stand in 3D.
const { pitch, w, z0, top, deep, eye, layers, items } = scene;
export const U = 400; // pixels to a metre, before the scene is scaled to the screen
export const LAP = 0.003; // metres by which pictures that meet overlap, so nothing behind them shows as a thin line
export { scene };

// A flat picture: x and z are its left and bottom edges
export const hang = (x, z, width, height, y = 0) => ({
  left: x * U,
  top: (eye - z - height) * U,
  width: width * U,
  height: height * U,
  transform: `translateZ(${-y * U}px)`,
});
const turned = (style, origin, turn) => ({ ...style, transformOrigin: origin, transform: turn });
export const Flat = ({ file, ...rest }) => <img src={`/shop/street/${file}.webp`} alt="" draggable="false" {...rest} />;

const ShopWindow = React.memo(({ i, onOpen }) => {
  // A hair wider and lower than the opening in the wall, and starting just behind it
  const left = i * pitch - w / 2 - LAP;
  const right = left + w + 2 * LAP;
  const low = z0 - LAP;
  const tall = top - low;
  const behind = `translateZ(${-LAP * U}px)`;
  return (
    <div className="shopWindow" data-x={i * pitch}>
      <Flat file={`${i}-back`} style={hang(left - LAP, low - LAP, right - left + 2 * LAP, tall + LAP, deep)} />
      <Flat file={`${i}-floor`} style={turned(hang(left, low, right - left, deep), "50% 100%", `${behind} rotateX(90deg)`)} />
      <Flat file={`${i}-left`} style={turned(hang(left, low - LAP, deep, tall + LAP), "0 50%", `${behind} rotateY(90deg)`)} />
      <Flat
        file={`${i}-right`}
        style={turned(hang(right - deep, low - LAP, deep, tall + LAP), "100% 50%", `${behind} rotateY(-90deg)`)}
      />
      {layers
        .filter((layer) => layer.i === i)
        .map((layer) => {
          const thing = onOpen && items[i].find(({ key }) => layer.name.startsWith(key));
          return (
            <div
              key={layer.name}
              className={thing ? "thing" : "scenery"}
              data-thing={thing && `${i}:${thing.key}`}
              style={hang(i * pitch + layer.x, layer.z, layer.w, layer.h, layer.y)}
              onClick={thing && (() => onOpen(i, thing.key))}
            >
              <Flat file={`${i}-${layer.name}`} />
            </div>
          );
        })}
    </div>
  );
});

export default ShopWindow;
