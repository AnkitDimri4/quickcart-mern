import React from "react";
import { Link } from "react-router-dom";
import { Rating } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import useAddToCart from "../../utils/useAddToCart";
import { categoryLabel, rupees } from "../../utils/catalog";
import ProductPicture from "../Product/ProductPicture";
import "./ProductCard.css";

// `big` gives the card a tile four times the size
const ProductCard = ({ product, big }) => {
  const addToCart = useAddToCart();
  const soldOut = product.Stock < 1;

  return (
    <article className={big ? "productCard big" : "productCard"}>
      <Link to={`/product/${product._id}`} className="cardLink">
        <ProductPicture product={product} word={product.brand || categoryLabel(product.category)} />
        <p className="cardBrand">{product.brand || categoryLabel(product.category)}</p>
        <h3>{product.name}</h3>
        {product.numOfReviews > 0 && (
          <span className="cardRating">
            <Rating value={product.ratings} readOnly precision={0.5} size="small" />({product.numOfReviews})
          </span>
        )}
      </Link>
      <div className="cardFoot">
        <span className="cardPrice">{rupees(product.price)}</span>
        {product.sizes?.length > 0 && !soldOut ? (
          <Link to={`/product/${product._id}`} className="cardAdd" aria-label={`Choose a size of ${product.name}`}>
            Sizes
          </Link>
        ) : (
          <button
            type="button"
            className="cardAdd"
            disabled={soldOut}
            aria-label={soldOut ? `${product.name} is sold out` : `Add ${product.name} to your cart`}
            onClick={() => addToCart(product)}
          >
            {soldOut ? "Sold out" : <AddIcon />}
          </button>
        )}
      </div>
    </article>
  );
};

export default ProductCard;
