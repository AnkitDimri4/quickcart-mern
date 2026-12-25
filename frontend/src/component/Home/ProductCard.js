import React from "react";
import { Link } from "react-router-dom";
import { Rating } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import useAddToCart from "../../utils/useAddToCart";
import { categoryLabel, offerPercent, rupees } from "../../utils/catalog";
import ProductPicture from "../Product/ProductPicture";
import SaveButton from "../Product/SaveButton";
import "./ProductCard.css";

// `big` gives the card a tile four times the size
const ProductCard = ({ product, big }) => {
  const addToCart = useAddToCart();
  const soldOut = product.Stock < 1;
  const { sizes = [], colors = [] } = product;
  const offer = offerPercent(product);
  const toChoose = [colors.length > 1 && "colour", sizes.length > 0 && "size"].filter(Boolean).join(" and ");

  return (
    <article className={big ? "productCard big" : "productCard"}>
      <Link to={`/product/${product._id}`} className="cardLink">
        <ProductPicture product={product} word={product.brand || categoryLabel(product.category)} second>
          {offer > 0 && <span className="cardOffer">{offer}% off</span>}
        </ProductPicture>
        <p className="cardBrand">{product.brand || categoryLabel(product.category)}</p>
        <h3>{product.name}</h3>
        {product.numOfReviews > 0 && (
          <span className="cardRating">
            <Rating value={product.ratings} readOnly precision={0.5} size="small" />({product.numOfReviews})
          </span>
        )}
        {colors.length > 1 && (
          <span className="cardColours" role="img" aria-label={`${colors.length} colours`}>
            {colors.map(({ name, hex }) => (
              <i key={name} style={{ background: hex }} />
            ))}
          </span>
        )}
      </Link>
      <SaveButton product={product} />
      <div className="cardFoot">
        <span className="cardPrice">
          {rupees(product.price)}
          {offer > 0 && <s>{rupees(product.oldPrice)}</s>}
        </span>
        {toChoose && !soldOut ? (
          <Link
            to={`/product/${product._id}`}
            className="cardAdd"
            aria-label={`Choose a ${toChoose} for ${product.name}`}
          >
            Choose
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
