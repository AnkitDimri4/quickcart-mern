import React, { useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import axios from "../../axiosIn";
import { CATEGORIES, rupees, wordsOf } from "../../utils/catalog";
import { goesWith } from "../../utils/goesWith";
import smoothly from "../../utils/smoothly";
import useDraft from "../../utils/useDraft";
import useFetch from "../../utils/useFetch";
import useOrder from "../../utils/useOrder";
import useSend from "../../utils/useSend";
import WindowPicture, { HANGING, nameFit, nameLook, photographed } from "../Collection/WindowPicture";
import ShopError from "../Home/ShopError";
import Loader from "../layout/Loader/Loader";
import MetaData from "../layout/MetaData";
import Photo from "../Product/Photo";
import AskTwice from "./AskTwice";
import { inWindow, UNPAINTED } from "./CollectionList";
import Colours from "./Colours";
import MoveButtons from "./MoveButtons";
import OfficeNav from "./OfficeNav";
import SaveBar from "./SaveBar";
import "./CollectionForm.css";

const MOST = 40; // things in one collection
const AT_ONCE = 24; // things on the shelf before "Show more"
const TINS = { "--tin": "url(/shop/office/tin.webp)", "--tinPaint": "url(/shop/office/tin-paint.webp)" };

const toForm = ({ name = "", line = "", story = "", accent = "", hidden = false, products = [] } = {}, byId) => ({
  name,
  line,
  story,
  accent,
  hidden,
  products: products.filter((id) => byId.has(id)), // without those that were deleted from the shop
});

const Thing = ({ product: { _id, name, price, Stock, images }, onAdd, full }) => (
  <li style={{ viewTransitionName: `thing-${_id}` }}>
    <button type="button" disabled={full} onClick={() => onAdd(_id)}>
      <Photo src={images[0]?.url} small width="200" height="250" loading="lazy" />
      <span className="srOnly">Add</span>
      {name}
      <small>{Stock ? rupees(price) : "Sold out"}</small>
    </button>
  </li>
);

// Everything that isn't in the window yet. The things that go with what's in it come first.
const Shelf = ({ products, inside, onAdd }) => {
  const place = useRef(null);
  const [looked, setLooked] = useState(""); // what is looked for
  const [kind, setKind] = useState("");
  const [shown, setShown] = useState(AT_ONCE);
  const full = inside.length >= MOST;
  const looking = looked.trim() || kind;

  const free = products.filter((one) => !inside.includes(one));
  const words = looked.toLowerCase().split(/\s+/).filter(Boolean);
  const found = free.filter((one) => (!kind || one.category === kind) && words.every((word) => wordsOf(one).includes(word)));
  const matching = looking ? [] : goesWith(inside, free);
  const others = found.filter((one) => !matching.includes(one));

  // On a phone the list above gets longer. The shelf stays where it is under the finger.
  const add = (id, next = looked) =>
    smoothly(() => {
      const top = place.current.getBoundingClientRect().top;
      flushSync(() => {
        onAdd(id);
        setLooked(next);
      });
      window.scrollBy(0, place.current.getBoundingClientRect().top - top);
    });

  // Enter hangs up the first one that's found, and doesn't save the form
  const keys = (e) => {
    if (e.key !== "Enter") return;
    e.preventDefault();
    if (!words.length || !found.length || full) return;
    add(found[0]._id, "");
  };

  return (
    <section ref={place} className="shelf">
      <h2>On the shelf</h2>
      {full && <p>The window is full: it holds {MOST} things.</p>}
      <div className="shelfFind">
        <input
          type="search"
          className="officeFind"
          value={looked}
          onChange={(e) => setLooked(e.target.value)}
          onKeyDown={keys}
          placeholder="Name, brand or word"
          aria-label="Find something on the shelf"
        />
        <select className="officeSort" value={kind} onChange={(e) => setKind(e.target.value)} aria-label="Which kind">
          <option value="">Everything</option>
          {CATEGORIES.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>
      {matching.length > 0 && (
        <>
          <h3>Goes with what's in the window</h3>
          <ul className="shelfThings">
            {matching.map((product) => (
              <Thing key={product._id} product={product} onAdd={add} full={full} />
            ))}
          </ul>
          <h3>Everything else</h3>
        </>
      )}
      {others.length > 0 ? (
        <ul className="shelfThings">
          {others.slice(0, shown).map((product) => (
            <Thing key={product._id} product={product} onAdd={add} full={full} />
          ))}
        </ul>
      ) : (
        <p className="shelfNone">{looking ? "Nothing on the shelf fits that." : "The shelf is empty."}</p>
      )}
      {others.length > shown && (
        <button type="button" className="btn quiet" onClick={() => setShown(shown + AT_ONCE)}>
          Show more
        </button>
      )}
    </section>
  );
};

const Form = ({ id, collection, products }) => {
  const navigate = useNavigate();
  const byId = useMemo(() => new Map(products.map((one) => [one._id, one])), [products]);
  const { place, form, saved, changed, set, settle, undo, forget } = useDraft(id || "new collection", () => toForm(collection, byId));
  const [send, busy] = useSend();
  const { held, chosen, at, choose, move, drag } = useOrder(form.products, (next) => set({ products: next }));

  const slug = collection?.slug;
  const fixed = photographed(slug);
  const accent = form.accent || UNPAINTED;
  const things = form.products.map((one) => byId.get(one)).filter(Boolean);

  // The first one brings its own colour, until you choose another
  const add = (one) => set((now) => ({ products: [...now.products, one], accent: now.accent || byId.get(one).accent || "" }));
  const takeOut = (one) => set((now) => ({ products: now.products.filter((other) => other !== one) }));

  const save = async (e) => {
    e.preventDefault();
    if (busy || !changed) return;
    const body = { ...form, accent, name: form.name.trim() };
    const answer = await send(
      () => (id ? axios.put(`/api/v1/admin/collections/${id}`, body) : axios.post("/api/v1/admin/collections", body)),
      `${body.name} is saved`
    );
    if (!answer) return;
    if (id) {
      settle(toForm(answer.collection, byId), form);
      return;
    }
    forget();
    navigate(`/admin/collection/${answer.collection._id}`, { replace: true, state: { made: answer.collection } });
  };

  const remove = async () => {
    if (!(await send(() => axios.delete(`/api/v1/admin/collections/${id}`), `${saved.name} is deleted`))) return;
    undo();
    forget();
    navigate("/admin/collections");
  };

  return (
    <form ref={place} className="dresser" onSubmit={save}>
      <h1 className="srOnly">{id ? saved.name : "New collection"}</h1>
      <div className="collectionHero">
        <WindowPicture collection={{ slug, accent, cover: inWindow(things) }} light={!form.hidden} />
        <label
          className={`wrap dresserName ${form.hidden ? "windowName" : nameLook(slug, accent)}`}
          style={{ "--fit": nameFit(form.name || "Its name") }}
          data-name={form.name || "Its name"}
        >
          <textarea
            required
            rows="1"
            maxLength="60"
            aria-label="Name of the collection"
            placeholder="Its name"
            value={form.name}
            onChange={(e) => set({ name: e.target.value.replace(/\n/g, "") })}
          />
        </label>
      </div>

      <div className="bench">
        <div className="wrap">
          {fixed ? (
            <p>This window was photographed with its things in it, so its picture stays the same.</p>
          ) : (
            <div style={TINS}>
              <Colours look="tins" label="Colour of the walls" value={form.accent} picture={things[0]?.images[0]?.url} onChange={(next) => set({ accent: next })}>
                Take it from the first photo
              </Colours>
            </div>
          )}
          <label className="switch">
            <input type="checkbox" role="switch" checked={!form.hidden} onChange={(e) => set({ hidden: !e.target.checked })} />
            {form.hidden ? "The light is off: visitors don't see it" : "The light is on: visitors see it"}
          </label>
        </div>
      </div>

      <div className="wrap collectionStory dresserStory">
        <label>
          <span>Short line, next to its name</span>
          <textarea
            className="storyLine"
            rows="2"
            maxLength="120"
            placeholder="Such as: one case, two days, no plan."
            value={form.line}
            onChange={(e) => set({ line: e.target.value.replace(/\n/g, "") })}
          />
        </label>
        <label>
          <span>Story, on its page</span>
          <textarea
            rows="4"
            maxLength="1000"
            placeholder="Why do these things belong together?"
            value={form.story}
            onChange={(e) => set({ story: e.target.value })}
          />
          <small>{form.story.length.toLocaleString("en-IN")} of 1,000</small>
        </label>
      </div>

      <div className="wrap dresserThings">
        <section>
          <h2>In the window</h2>
          <p>
            {things.length
              ? `${fixed ? "" : `The first ${HANGING} hang in it. `}Drag them into order, or choose one to move it.`
              : "Nothing yet. Press something on the shelf to hang it up."}
          </p>
          <ol>
            {things.map(({ _id, name, price, Stock, images }, i) => (
              <li key={_id} className={held === _id ? "held" : undefined} style={{ viewTransitionName: `thing-${_id}` }} {...drag(_id)}>
                <button type="button" aria-pressed={chosen === _id} onClick={() => choose(_id)}>
                  <b>{i + 1}</b>
                  <Photo src={images[0]?.url} small width="200" height="250" draggable="false" />
                  <span>
                    {name}
                    <small>{Stock ? rupees(price) : "Sold out"}</small>
                  </span>
                </button>
                <button type="button" className="rowsGone" aria-label={`Take ${name} out`} onClick={() => smoothly(() => takeOut(_id))}>
                  ×
                </button>
                {chosen === _id && (
                  <p>
                    <MoveButtons at={at} many={things.length} onMove={(to) => move(_id, to)} onAway={() => takeOut(_id)}>
                      Take it out
                    </MoveButtons>
                  </p>
                )}
              </li>
            ))}
          </ol>
        </section>
        <Shelf products={products} inside={things} onAdd={add} />
      </div>

      {id && (
        <p className="wrap dresserMore">
          {!saved.hidden && saved.products.length > 0 && (
            <Link to={`/collections/${slug}`} className="btn quiet">
              See it in the shop
            </Link>
          )}
          <AskTwice className="btn quiet danger" question="Really delete it?" busy={busy} onYes={remove}>
            Delete this collection
          </AskTwice>
          Its things stay in the shop.
        </p>
      )}

      {changed && (
        <SaveBar
          needed={form.name.trim() ? [] : ["a name"]}
          busy={busy}
          undo={id ? "Undo the changes" : "Start again"}
          onUndo={undo}
          save={id ? "Save" : "Open this window"}
        />
      )}
    </form>
  );
};

const CollectionForm = () => {
  const { id } = useParams();
  const { state } = useLocation();
  const collections = useFetch("/api/v1/admin/collections");
  const shop = useFetch("/api/v1/admin/products");
  const made = id && state?.made?._id === id ? state.made : null; // it was made a moment ago
  const collection = collections.data?.collections.find(({ _id }) => _id === id) || made;

  const again = () => {
    collections.retry();
    shop.retry();
  };

  return (
    <div>
      <MetaData title={`${id ? "A collection" : "New collection"} | Back office`} />
      <OfficeNav />
      {collections.error || shop.error ? (
        <ShopError onRetry={again} />
      ) : !collections.data || !shop.data ? (
        <Loader />
      ) : id && !collection ? (
        <div className="notice">
          <h1>This collection isn't there any more</h1>
          <Link to="/admin/collections" className="btn">
            All collections
          </Link>
        </div>
      ) : (
        <Form key={id || "new"} id={id} collection={collection || undefined} products={shop.data.products} />
      )}
    </div>
  );
};

export default CollectionForm;
