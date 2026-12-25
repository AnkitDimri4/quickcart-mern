import React from "react";
import { useSelector, useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { addItemsToCart, removeItemsFromCart } from "../../actions/cartAction";
import { choiceText, lineKey, rupees } from "../../utils/catalog";
import totals, { FREE_OVER } from "../../utils/totals";
import MetaData from "../layout/MetaData";
import WallNotice from "../layout/WallNotice";
import Photo from "../Product/Photo";
import Receipt from "./Receipt";
import Title from "../layout/Title";
import "./Cart.css";

const Cart = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { cartItems } = useSelector((state) => state.cart);
  // The stock is shared by all sizes and colours of a product
  const allInCart = ({ product }) =>
    cartItems.reduce((sum, item) => (item.product === product ? sum + item.quantity : sum), 0);
  const sums = totals(cartItems);

  const change = async (item, quantity) => {
    try {
      await dispatch(addItemsToCart(item.product, quantity, item));
    } catch {
      toast.error("That didn't reach the shop. Please try again.");
    }
  };

  if (cartItems.length === 0) {
    return (
      <WallNotice page="Your basket" title="Your basket is empty." look="cart">
        <p>Put something you like in it and it will wait for you here.</p>
        <Link to="/products" className="btn light">
          Go to the shop
        </Link>
      </WallNotice>
    );
  }

  return (
    <div className="counterPage">
      <MetaData title="Your basket | QuickCart" />
      <div className="counterMain">
        <Title look="cart" tag={[cartItems.reduce((sum, { quantity }) => sum + quantity, 0), "thing"]}>Your basket</Title>
        <ul className="cartList">
          {cartItems.map((item) => (
            <li key={lineKey(item)}>
              <Link to={`/product/${item.product}`} className="cartPicture" tabIndex={-1} aria-hidden="true">
                <Photo src={item.image} width="960" height="1200" />
              </Link>
              <div className="cartName">
                <Link to={`/product/${item.product}`}>{item.name}</Link>
                <p>{choiceText(item) || `${rupees(item.price)} each`}</p>
                <button type="button" onClick={() => dispatch(removeItemsFromCart(item))}>
                  Take it out<span className="srOnly">: {item.name}</span>
                </button>
              </div>
              <div className="stepper">
                <button
                  type="button"
                  aria-label={`One fewer ${item.name}`}
                  disabled={item.quantity <= 1}
                  onClick={() => change(item, item.quantity - 1)}
                >
                  −
                </button>
                <output aria-label="Quantity">{item.quantity}</output>
                <button
                  type="button"
                  aria-label={`One more ${item.name}`}
                  disabled={allInCart(item) >= item.stock}
                  onClick={() => change(item, item.quantity + 1)}
                >
                  +
                </button>
              </div>
              <strong>{rupees(item.price * item.quantity)}</strong>
            </li>
          ))}
        </ul>
        {sums.shippingCharges > 0 && (
          <p className="cartNote">
            Spend {rupees(FREE_OVER - sums.subtotal + 1)} more and shipping is free.
          </p>
        )}
      </div>
      <Receipt items={cartItems} sums={sums}>
        <button type="button" className="btn" onClick={() => navigate("/login?redirect=/shipping")}>
          Check out
        </button>
      </Receipt>
    </div>
  );
};

export default Cart;
