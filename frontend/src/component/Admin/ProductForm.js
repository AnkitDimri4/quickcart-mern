import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import axios from "../../axiosIn";
import { CATEGORIES, edgeOf } from "../../utils/catalog";
import { edgeColour, readPicture } from "../../utils/picture";
import { LISTS, missing, often, toBody, toForm, toProduct, withId } from "../../utils/productForm";
import useFetch from "../../utils/useFetch";
import useSend from "../../utils/useSend";
import ProductCard from "../Home/ProductCard";
import ShopError from "../Home/ShopError";
import Loader from "../layout/Loader/Loader";
import MetaData from "../layout/MetaData";
import AskTwice from "./AskTwice";
import Chips from "./Chips";
import OfficeNav from "./OfficeNav";
import Pictures from "./Pictures";
import Rows from "./Rows";
import Studio from "./Studio";
import "./ProductForm.css";

const drafts = new Map(); // what was typed and not saved, by product. It's kept until the tab is closed or reloaded.
const andList = new Intl.ListFormat("en", { type: "conjunction" });

const Part = ({ title, help, children }) => (
  <section className="part">
    <div>
      <h2>{title}</h2>
      {help && <p>{help}</p>}
    </div>
    <div>{children}</div>
  </section>
);

// Rolls of paper in the colours of the shop, one in a colour of your own, or the colour behind the thing in its picture
const PaperRolls = ({ form, set }) => {
  const colour = form.accent || edgeOf(form.category);
  const colours = CATEGORIES.map(({ edge }) => edge);
  const own = colour && !colours.includes(colour);

  const fromPicture = async () => {
    const accent = await edgeColour(form.pictures[0].src);
    if (accent) set({ accent });
    else toast.info("There's no clear colour behind it. Choose one of the rolls.");
  };

  return (
    <div className="rolls">
      <div role="group" aria-label="Colour of the paper">
        {CATEGORIES.map(({ value, label, edge }) => (
          <button
            key={value}
            type="button"
            style={{ "--roll": edge }}
            aria-pressed={edge === colour}
            aria-label={`The colour of ${label}`}
            onClick={() => set({ accent: edge })}
          />
        ))}
        <label className={own ? "own chosen" : "own"} style={{ "--roll": own ? colour : "#e8e6e1" }}>
          <input type="color" aria-label="A colour of your own" value={colour || "#e8e6e1"} onChange={(e) => set({ accent: e.target.value })} />
          {!own && "+"}
        </label>
      </div>
      {form.pictures.length > 0 && (
        <button type="button" className="btn quiet" onClick={fromPicture}>
          Take it from the first picture
        </button>
      )}
    </div>
  );
};

const Form = ({ id, product, isNew, draft = "new" }) => {
  const navigate = useNavigate();
  const key = id || draft;
  const [saved, setSaved] = useState(() => toForm(product));
  const [form, setForm] = useState(() => drafts.get(key) || saved);
  const [claps, setClaps] = useState(isNew ? 1 : 0);
  const [flashes, setFlashes] = useState(0);
  const [over, setOver] = useState(false);
  const [send, busy] = useSend();
  const place = useRef(null);
  const { data } = useFetch("/api/v1/admin/products");
  const changed = form !== saved;
  const needed = missing(form);

  const set = useCallback((change) => setForm((now) => ({ ...now, ...(typeof change === "function" ? change(now) : change) })), []);
  const start = (next) => {
    setSaved(next);
    setForm(next);
  };

  useEffect(() => {
    if (!changed) {
      drafts.delete(key);
      return undefined;
    }
    drafts.set(key, form);
    const ask = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", ask);
    return () => window.removeEventListener("beforeunload", ask);
  }, [changed, form, key]);

  const addFiles = useCallback(
    async (files) => {
      const pictures = files.filter(({ type }) => type.startsWith("image/"));
      if (files.length > pictures.length) toast.error("Only pictures can be added here.");
      const read = await Promise.allSettled(pictures.map((file) => readPicture(file, 1600)));
      read.forEach(({ reason }) => reason && toast.error(reason.message));
      const added = read.filter(({ value }) => value).map(({ value }) => withId({ src: value }));
      if (!added.length) return;
      set((now) => ({ pictures: [...now.pictures, ...added] }));
      setFlashes((n) => n + 1);
      const accent = await edgeColour(added[0].src);
      set((now) => ({ accent: now.accent || accent || "" }));
    },
    [set]
  );

  // Ctrl or Cmd and S saves. A copied picture can be pasted anywhere on the page.
  useEffect(() => {
    const keys = (e) => {
      if (e.key !== "s" || !(e.metaKey || e.ctrlKey)) return;
      e.preventDefault();
      document.activeElement?.blur(); // so a word that's still being typed is added first
      setTimeout(() => place.current?.requestSubmit());
    };
    const paste = (e) => e.clipboardData.files.length && addFiles([...e.clipboardData.files]);
    window.addEventListener("keydown", keys);
    window.addEventListener("paste", paste);
    return () => {
      window.removeEventListener("keydown", keys);
      window.removeEventListener("paste", paste);
    };
  }, [addFiles]);

  const save = async (e) => {
    e.preventDefault();
    if (busy || !changed) return;
    const again = e.nativeEvent.submitter?.value === "again";
    const body = toBody(form);
    const answer = await send(
      () => (id ? axios.put(`/api/v1/admin/product/${id}`, body) : axios.post("/api/v1/admin/product/new", body)),
      `${form.name.trim()} is ${id ? "saved" : "in the shop"}`
    );
    if (!answer) return;
    if (id) {
      const next = toForm(answer.product);
      setSaved(next);
      setForm((now) => (now === form ? next : now)); // something typed while it was being saved stays
      setClaps(claps + 1);
    } else if (again) {
      start(toForm({ category: form.category, brand: form.brand }));
      setClaps(claps + 1);
      window.scrollTo({ top: 0 });
      place.current.querySelector("textarea").focus({ preventScroll: true });
    } else {
      drafts.delete(key);
      navigate(`/admin/product/${answer.product._id}`, { replace: true, state: { made: answer.product } });
    }
  };

  const remove = async () => {
    if (!(await send(() => axios.delete(`/api/v1/admin/product/${id}`), `${saved.name} is deleted`))) return;
    setForm(saved);
    drafts.delete(key);
    navigate("/admin/products");
  };

  // What others of its kind have, to choose from
  const others = (data?.products || []).filter(({ _id }) => _id !== id);
  const kin = others.filter(({ category }) => category === form.category);
  const facts = kin.flatMap(({ specs }) => specs);
  const labels = often(facts.map(({ label }) => label));
  const nextFact = labels.find((label) => !form.specs.some((one) => one.label.trim() === label)) || "Weight";
  const sizes = often(kin.filter((one) => one.sizes.length).map((one) => one.sizes.join(",")))[0]?.split(",");
  const words = often(kin.flatMap(({ tags }) => tags)).filter((word) => !form.tags.includes(word)).slice(0, 8);
  const files = (e) => e.dataTransfer.types.includes("Files");

  return (
    <form
      ref={place}
      className="productForm"
      onSubmit={save}
      onDragOver={(e) => {
        if (!files(e)) return;
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget) && setOver(false)}
      onDrop={(e) => {
        if (!files(e)) return;
        e.preventDefault();
        setOver(false);
        addFiles([...e.dataTransfer.files]);
      }}
    >
      <h1 className="srOnly">{id ? saved.name : "New product"}</h1>
      <Studio
        form={form}
        set={set}
        brands={often(others.map(({ brand }) => brand).filter(Boolean))}
        claps={claps}
        flashes={flashes}
        over={over}
        onFiles={addFiles}
      />
      {form.pictures.length > 0 && <Pictures pictures={form.pictures} onChange={(pictures) => set({ pictures })} onFiles={addFiles} />}

      <div className="wrap productFormBody">
        <div>
          <Part title="What it's like" help="The first thing people read on its page.">
            <label className="words">
              <span className="srOnly">Description</span>
              <textarea
                required
                rows="5"
                maxLength="4000"
                placeholder="What is it, and why would someone want it?"
                value={form.description}
                onChange={(e) => set({ description: e.target.value })}
              />
              <small>{form.description.length.toLocaleString("en-IN")} of 4,000</small>
            </label>
          </Part>
          <Part title="Highlights" help="Up to eight short reasons to buy it.">
            <Rows rows={form.highlights} list={LISTS.highlights} name="highlight" read={(text) => ({ text })} onChange={(highlights) => set({ highlights })}>
              {({ text }, change) => (
                <input type="text" aria-label="Highlight" maxLength="120" placeholder="Such as: all day on one charge" value={text} onChange={(e) => change({ text: e.target.value })} />
              )}
            </Rows>
          </Part>
          <Part title="Facts" help="A list from the maker can be pasted here at once.">
            <Rows
              rows={form.specs}
              list={LISTS.specs}
              name="fact"
              read={(line) => {
                const [, label, value] = line.match(/^(.*?)\s*(?::|\t)\s*(.*)$/) || [null, "", line];
                return { label: label.slice(0, 40), value: value.slice(0, 120) };
              }}
              onChange={(specs) => set({ specs })}
            >
              {(row, change) => (
                <>
                  <input
                    type="text"
                    list="facts"
                    aria-label="What the fact is about"
                    maxLength="40"
                    placeholder={nextFact}
                    required={Boolean(row.value.trim())}
                    value={row.label}
                    onChange={(e) => change({ label: e.target.value })}
                  />
                  <input
                    type="text"
                    aria-label={row.label || "The fact"}
                    maxLength="120"
                    placeholder={facts.find(({ label }) => label === (row.label.trim() || nextFact))?.value || "1.3 kg"}
                    required={Boolean(row.label.trim())}
                    value={row.value}
                    onChange={(e) => change({ value: e.target.value })}
                  />
                </>
              )}
            </Rows>
            <datalist id="facts">
              {labels.map((label) => (
                <option key={label} value={label} />
              ))}
            </datalist>
          </Part>
          <Part title="Colours" help="Only if there's more than one. Choosing a colour in the shop shows its picture.">
            <Rows rows={form.colors} list={LISTS.colors} name="colour" onChange={(colors) => set({ colors })}>
              {(row, change) => (
                <>
                  <input type="color" aria-label={`Colour of ${row.name || "the next one"}`} value={row.hex} onChange={(e) => change({ hex: e.target.value })} />
                  <input type="text" aria-label="Name of the colour" maxLength="30" placeholder="Such as: midnight" value={row.name} onChange={(e) => change({ name: e.target.value })} />
                  {row.name.trim() && form.pictures.length > 1 && (
                    <span className="pickPicture" role="group" aria-label={`Picture of ${row.name}`}>
                      {form.pictures.map((picture, i) => (
                        <button
                          key={picture.id}
                          type="button"
                          aria-label={`Picture ${i + 1}`}
                          aria-pressed={picture.id === (form.pictures.find((one) => one.id === row.picture) || form.pictures[0]).id}
                          onClick={() => change({ picture: picture.id })}
                        >
                          <img src={picture.src} alt="" />
                        </button>
                      ))}
                    </span>
                  )}
                </>
              )}
            </Rows>
          </Part>
          <Part title="Sizes" help="Leave it empty if there's only one.">
            <Chips
              label="Such as: M"
              values={form.sizes}
              onChange={(next) => set({ sizes: next })}
              most={15}
              longest={12}
              suggest={sizes?.some((size) => !form.sizes.includes(size)) ? [[sizes.join(", "), sizes]] : []}
            />
          </Part>
          <Part title="Search words" help="Words people may type that aren't in its name.">
            <Chips label="Such as: gift" values={form.tags} onChange={(tags) => set({ tags })} most={15} longest={30} suggest={words.map((word) => [word, [word]])} small />
          </Part>
          <Part title="Colour of its page" help="The paper behind it, and the light on its page.">
            <PaperRolls form={form} set={set} />
          </Part>
          <Part title="Home page">
            <label className="switch">
              <input type="checkbox" role="switch" checked={form.featured} onChange={(e) => set({ featured: e.target.checked })} />
              Show it on the home page's stage
            </label>
          </Part>
          {id && (
            <Part title="More">
              <p className="productMore">
                <Link to={`/admin/product?like=${id}`} className="btn quiet">
                  Start a new one like it
                </Link>
                <AskTwice className="btn quiet danger" question="Really delete it?" busy={busy} onYes={remove}>
                  Delete it
                </AskTwice>
              </p>
            </Part>
          )}
        </div>
        <aside aria-label="How it looks in the shop">
          <h2>In the shop</h2>
          <div inert="" aria-hidden="true">
            <ProductCard product={{ ...product, ...toProduct(form), _id: key, name: form.name || "New product" }} />
          </div>
          {id && <Link to={`/product/${id}`}>See its page</Link>}
        </aside>
      </div>

      {changed && (
        <div className="saveBar">
          <div className="wrap">
            <p role="status" className={needed.length ? "long" : undefined}>
              {needed.length ? `Still needed: ${andList.format(needed)}.` : "Not saved yet."}
            </p>
            <button type="button" className="plain" onClick={() => setForm(saved)}>
              {id ? "Undo the changes" : "Start again"}
            </button>
            {!id && (
              <button type="submit" value="again" className="plain" disabled={busy}>
                Save and make another
              </button>
            )}
            <button type="submit" className="btn light" disabled={busy}>
              {busy ? "Saving…" : id ? "Save" : "Put it in the shop"}
            </button>
          </div>
        </div>
      )}
    </form>
  );
};

// The product to change, or the one a new one starts from
const Loaded = ({ id, from }) => {
  const { state } = useLocation();
  const made = id && state?.made?._id === id ? state.made : null; // it was made a moment ago
  const { data, error, status, retry } = useFetch(`/api/v1/product/${encodeURIComponent(from)}`);
  const product = data?.product || made;

  if (!product && error) {
    return status === 404 || status === 400 ? (
      <div className="notice">
        <h1>This product isn't in the shop any more</h1>
        <Link to="/admin/products" className="btn">
          All products
        </Link>
      </div>
    ) : (
      <ShopError onRetry={retry} />
    );
  }
  if (!product) return <Loader />;
  if (id) return <Form id={id} product={product} isNew={Boolean(made)} />;
  const { images, turn, ratings, numOfReviews, _id, ...like } = product; // its pictures belong to the first one
  return <Form product={like} draft={`like ${from}`} />;
};

const ProductForm = () => {
  const { id } = useParams();
  const like = useSearchParams()[0].get("like");
  return (
    <div>
      <MetaData title={`${id ? "A product" : "New product"} | Back office`} />
      <OfficeNav />
      {id || like ? <Loaded key={`${id} ${like}`} id={id} from={id || like} /> : <Form key="new" />}
    </div>
  );
};

export default ProductForm;
