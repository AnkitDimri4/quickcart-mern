import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import axios from "../../axiosIn";
import { count } from "../../utils/office";
import smoothly from "../../utils/smoothly";
import useFetch from "../../utils/useFetch";
import useOrder from "../../utils/useOrder";
import useSend from "../../utils/useSend";
import WindowPicture, { nameFit } from "../Collection/WindowPicture";
import ShopError from "../Home/ShopError";
import Loader from "../layout/Loader/Loader";
import MetaData from "../layout/MetaData";
import OfficeNav from "./OfficeNav";
import OfficeTitle from "./OfficeTitle";
import "./CollectionList.css";

const PAUSE = 700; // after the last move, so several of them are saved at once
const ORDER = "/api/v1/admin/collections/order";
export const UNPAINTED = "#f4f1ea";
export const inWindow = (things) => things.map(({ _id, images }) => ({ _id, image: images[0] }));

const whatsIn = (things) => {
  if (!things.length) return "Nothing in it, so nobody sees it";
  const gone = things.filter(({ Stock }) => !Stock).length;
  return [count(things.length, "thing"), gone > 0 && `${gone} sold out`].filter(Boolean).join(", ");
};

// One collection as its window in the street
const Dressed = ({ collection, things, place, many, held, drag, onMove, onChange }) => {
  const [send, busy] = useSend();
  const { _id, name, slug, accent, hidden } = collection;

  const switchLight = async () => {
    const news = hidden ? `The light is on: ${name} is in the shop` : `The light is off: visitors don't see ${name}`;
    const data = await send(() => axios.put(`/api/v1/admin/collections/${_id}`, { hidden: !hidden }), news);
    if (data) onChange(data.collection);
  };

  return (
    <li className={held ? "held" : undefined} style={{ "--i": Math.min(place, 9), viewTransitionName: `window-${_id}` }}>
      <Link to={`/admin/collection/${_id}`} {...drag}>
        <WindowPicture collection={{ slug, accent, cover: inWindow(things) }} light={!hidden} />
        <strong style={{ "--fit": nameFit(name) }}>{name}</strong>
      </Link>
      <div className="dressedBar">
        <b>{place + 1}</b>
        <span>{whatsIn(things)}</span>
        <button type="button" className="dressedMove" aria-label={`Put ${name} earlier`} disabled={!place} onClick={() => onMove(place - 1)}>
          ←
        </button>
        <button type="button" className="dressedMove" aria-label={`Put ${name} later`} disabled={place === many - 1} onClick={() => onMove(place + 1)}>
          →
        </button>
        <button type="button" className="toggle" aria-pressed={!hidden} aria-label={`Light in ${name}`} disabled={busy} onClick={switchLight}>
          Light
        </button>
      </div>
    </li>
  );
};

const CollectionList = () => {
  const { data, error, retry } = useFetch("/api/v1/admin/collections");
  const shop = useFetch("/api/v1/admin/products");
  const [changed, setChanged] = useState({});
  const [order, setOrder] = useState(null); // the ids, once they've been moved
  const [send] = useSend();
  const unsaved = useRef(null); // the order that isn't sent yet

  const byId = useMemo(() => new Map(shop.data?.products.map((one) => [one._id, one])), [shop.data]);
  const collections = (data?.collections || []).map((one) => ({ ...one, ...changed[one._id] }));
  const ids = order || collections.map(({ _id }) => _id);

  const { held, move, drag } = useOrder(ids, (next) => {
    unsaved.current = next;
    setOrder(next);
  });

  // Saved a moment after the last move, and never while one is still held
  useEffect(() => {
    if (!unsaved.current || held) return undefined;
    const timer = setTimeout(async () => {
      const next = unsaved.current;
      unsaved.current = null;
      if (await send(() => axios.put(ORDER, { collections: next }), "They stand in this order in the shop now")) return;
      unsaved.current = null;
      setOrder(null);
      retry();
    }, PAUSE);
    return () => clearTimeout(timer);
  }, [order, held, send, retry]);

  // Leaving the page doesn't lose the last move
  useEffect(
    () => () => {
      if (unsaved.current) axios.put(ORDER, { collections: unsaved.current }).catch(() => {});
    },
    []
  );

  const again = () => {
    retry();
    shop.retry();
  };

  return (
    <div>
      <MetaData title="Collections | Back office" />
      <OfficeNav />
      <OfficeTitle picture="collections" sizes={[[2400, 640], [1080, 968]]}>
        Collections
      </OfficeTitle>

      {error || shop.error ? (
        <ShopError onRetry={again} />
      ) : !data || !shop.data ? (
        <Loader />
      ) : (
        <div className="wrap">
          <p className="dressedHelp">
            {ids.length
              ? "Every collection is a window of the shop. Open one to dress it, move it to another place, or switch its light off to hide it."
              : "No collections yet. Eight of them come with the sample products on the Products page."}
          </p>
          <ul className="dressed">
            {ids.map((id, place) => {
              const collection = collections.find(({ _id }) => _id === id);
              return (
                <Dressed
                  key={id}
                  collection={collection}
                  things={collection.products.map((one) => byId.get(one)).filter(Boolean)}
                  place={place}
                  many={ids.length}
                  held={held === id}
                  drag={drag(id)}
                  onMove={(to) => smoothly(() => move(id, to))}
                  onChange={(next) => setChanged({ ...changed, [id]: next })}
                />
              );
            })}
            <li>
              <Link to="/admin/collection" className="dressedNew">
                <WindowPicture collection={{ accent: UNPAINTED }} />
                <strong>
                  <span aria-hidden="true">+</span> New collection
                </strong>
              </Link>
            </li>
          </ul>
        </div>
      )}
    </div>
  );
};

export default CollectionList;
