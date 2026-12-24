import React, { useEffect, useState } from "react";
import axios from "../../axiosIn";
import { categoryLabel } from "../../utils/catalog";
import ProductCard from "../Home/ProductCard";

// Up to four others of the same kind. With none to show, or no answer, it takes no space.
const MoreLikeThis = ({ product: { _id, category } }) => {
  const [others, setOthers] = useState([]);

  useEffect(() => {
    let current = true;
    setOthers([]);
    axios
      .get("/api/v1/products", { params: { category } })
      .then(({ data }) => current && setOthers(data.products.filter((item) => item._id !== _id).slice(0, 4)))
      .catch(() => {});
    return () => {
      current = false;
    };
  }, [_id, category]);

  if (others.length === 0) return null;

  return (
    <section className="wrap moreLikeThis">
      <h2 className="pageTitle">More {categoryLabel(category).toLowerCase()}</h2>
      <div className="products">
        {others.map((item) => (
          <ProductCard key={item._id} product={item} />
        ))}
      </div>
    </section>
  );
};

export default MoreLikeThis;
