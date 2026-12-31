import React, { useEffect, useState } from "react";
import { Checkbox, FormControlLabel, TextField } from "@mui/material";
import { toast } from "react-toastify";
import axios from "../../axiosIn";
import MetaData from "../layout/MetaData";
import OfficeNav from "./OfficeNav";
import "./admin.css";

const EMPTY = { name: "", line: "", story: "", accent: "#4a7dff", position: 100, hidden: false, products: [] };
const reason = (err) => err.response?.data?.message || "That didn't reach the shop. Please try again.";

const AdminCollections = () => {
  const [collections, setCollections] = useState([]);
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(null); // the collection being edited, or null for the list
  const [busy, setBusy] = useState(false);

  const load = () =>
    axios
      .get("/api/v1/admin/collections")
      .then(({ data }) => setCollections(data.collections))
      .catch((err) => toast.error(reason(err)));

  useEffect(() => {
    load();
    axios
      .get("/api/v1/admin/products")
      .then(({ data }) => setProducts(data.products))
      .catch((err) => toast.error(reason(err)));
  }, []);

  const set = (key) => (e) =>
    setForm({ ...form, [key]: e.target.type === "checkbox" ? e.target.checked : e.target.value });

  // In the order they're ticked, which is the order they're shown in
  const tick = (id) =>
    setForm({
      ...form,
      products: form.products.includes(id) ? form.products.filter((one) => one !== id) : [...form.products, id],
    });

  const run = async (request, done) => {
    setBusy(true);
    try {
      await request();
      toast.success(done);
      setForm(null);
      await load();
    } catch (err) {
      toast.error(reason(err));
    }
    setBusy(false);
  };

  const save = (e) => {
    e.preventDefault();
    const { _id, name, line, story, accent, position, hidden, products: ids } = form;
    const body = { name, line, story, accent, position: Number(position), hidden, products: ids };
    run(
      () => (_id ? axios.put(`/api/v1/admin/collections/${_id}`, body) : axios.post("/api/v1/admin/collections", body)),
      `${name} is saved`
    );
  };

  const remove = () => {
    if (!window.confirm(`Delete the collection "${form.name}"? Its products stay in the shop.`)) return;
    run(() => axios.delete(`/api/v1/admin/collections/${form._id}`), `${form.name} is deleted`);
  };

  return (
    <div className="dashboard">
      <MetaData title="Collections - Admin" />
      <OfficeNav />
      <div className="productListContainer">
        <div className="adminHead">
          <h1>{form ? form.name || "New collection" : "Collections"}</h1>
          <button type="button" className="btn quiet" onClick={() => setForm(form ? null : EMPTY)}>
            {form ? "Back to the list" : "New collection"}
          </button>
        </div>

        {!form ? (
          <ul className="adminCollections">
            {collections.map((collection) => (
              <li key={collection._id}>
                <button type="button" onClick={() => setForm({ ...EMPTY, ...collection })}>
                  <i style={{ background: collection.accent }} />
                  <strong>{collection.name}</strong>
                  <span>
                    {collection.products.length} products{collection.hidden && ", hidden"}
                  </span>
                </button>
              </li>
            ))}
            {collections.length === 0 && (
              <li>No collections yet. Add sample products on the Products page to get the first ones.</li>
            )}
          </ul>
        ) : (
          <form className="createProductForm" onSubmit={save}>
            <TextField fullWidth required margin="normal" label="Name" value={form.name} onChange={set("name")} />
            <TextField
              fullWidth
              margin="normal"
              label="Short line"
              helperText="Shown under the name"
              value={form.line}
              onChange={set("line")}
            />
            <TextField
              fullWidth
              multiline
              minRows={3}
              margin="normal"
              label="Story"
              value={form.story}
              onChange={set("story")}
            />
            <TextField
              fullWidth
              margin="normal"
              type="number"
              label="Place in the list"
              helperText="Smaller numbers come first"
              value={form.position}
              onChange={set("position")}
            />
            <TextField
              fullWidth
              margin="normal"
              type="color"
              label="Colour of the page"
              value={form.accent}
              onChange={set("accent")}
            />
            <FormControlLabel
              control={<Checkbox checked={form.hidden} onChange={set("hidden")} />}
              label="Hide it from visitors"
            />
            <fieldset className="pickProducts">
              <legend>Products, in the order you tick them. The first four make the cover.</legend>
              {products.map(({ _id, name }) => (
                <label key={_id}>
                  <input type="checkbox" checked={form.products.includes(_id)} onChange={() => tick(_id)} />
                  {name}
                  {form.products.includes(_id) && <b>{form.products.indexOf(_id) + 1}</b>}
                </label>
              ))}
            </fieldset>
            <div className="formButtons">
              <button type="submit" className="btn" disabled={busy}>
                Save collection
              </button>
              {form._id && (
                <button type="button" className="btn quiet" disabled={busy} onClick={remove}>
                  Delete
                </button>
              )}
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default AdminCollections;
