import React from "react";
import { Link } from "react-router-dom";
import AddIcon from "@mui/icons-material/Add";
import StarIcon from "@mui/icons-material/Star";
import useAddToCart from "../../utils/useAddToCart";
import { categoryLabel, offerPercent, rupees } from "../../utils/catalog";
import ProductPicture from "../Product/ProductPicture";
import SaveButton from "../Product/SaveButton";
import "./ProductCard.css";

// A large one takes the place of four small ones
const ProductCard = ({ product, large }) => {
  const addToCart = useAddToCart();
  const soldOut = product.Stock < 1;
  const { sizes = [], colors = [] } = product;
  const offer = offerPercent(product);
  const toChoose = [colors.length > 1 && "colour", sizes.length > 0 && "size"].filter(Boolean).join(" and ");

  return (
    <article className={large ? "productCard large" : "productCard"}>
      <Link to={`/product/${product._id}`} className="cardLink">
        <ProductPicture product={product} second>
          <span className="cardPrice">
            <span className="priceTag">
              {rupees(product.price)}
              {offer > 0 && <s>{rupees(product.oldPrice)}</s>}
            </span>
          </span>
        </ProductPicture>
        <h3>{product.name}</h3>
        <p className="cardMore">
          {product.brand || categoryLabel(product.category)}
          {product.numOfReviews > 0 && (
            <span role="img" aria-label={`Rated ${product.ratings.toFixed(1)} out of 5`}>
              <StarIcon fontSize="inherit" />
              {product.ratings.toFixed(1)}
            </span>
          )}
          {colors.length > 1 && (
            <span className="cardColours" role="img" aria-label={`${colors.length} colours`}>
              {colors.map(({ name, hex }) => (
                <i key={name} style={{ background: hex }} />
              ))}
            </span>
          )}
        </p>
      </Link>
      <SaveButton product={product} />
      {toChoose && !soldOut ? (
        <Link to={`/product/${product._id}`} className="cardAdd" aria-label={`Choose a ${toChoose} for ${product.name}`}>
          Choose
        </Link>
      ) : (
        <button
          type="button"
          className="cardAdd"
          disabled={soldOut}
          aria-label={soldOut ? `${product.name} is sold out` : `Add ${product.name} to your cart`}
          onClick={() => addToCart(product, 1, { color: colors[0]?.name })}
        >
          {soldOut ? "Sold out" : <AddIcon />}
        </button>
      )}
    </article>
  );
};

export default ProductCard;
