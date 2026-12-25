import React from "react";
import { useSelector, useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { addItemsToCart, removeItemsFromCart } from "../../actions/cartAction";
import { choiceText, lineKey, rupees } from "../../utils/catalog";
import MetaData from "../layout/MetaData";
import Photo from "../Product/Photo";
import "../layout/BigNotice.css";
import "./Cart.css";

const Cart = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { cartItems } = useSelector((state) => state.cart);
  // The stock is shared by all sizes and colours of a product
  const allInCart = ({ product }) =>
    cartItems.reduce((sum, item) => (item.product === product ? sum + item.quantity : sum), 0);
  const total = cartItems.reduce((sum, item) => sum + item.quantity * item.price, 0);

  const change = async (item, quantity) => {
    try {
      await dispatch(addItemsToCart(item.product, quantity, item));
    } catch {
      toast.error("That didn't reach the shop. Please try again.");
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="bigNotice">
        <MetaData title="Your cart | QuickCart" />
        <span aria-hidden="true">Zero</span>
        <h1>Your cart is empty.</h1>
        <p>Add something you like and it will wait for you here.</p>
        <Link to="/products" className="btn">
          Go to the shop
        </Link>
      </div>
    );
  }

  return (
    <div className="wrap cartPage">
      <MetaData title="Your cart | QuickCart" />
      <h1 className="shopTitle">Your cart</h1>

      <div className="cartBody">
        <ul className="cartList">
          {cartItems.map((item) => (
            <li key={lineKey(item)}>
              <Link to={`/product/${item.product}`} className="cartPicture" tabIndex={-1} aria-hidden="true">
                <Photo src={item.image} width="120" height="120" />
              </Link>
              <div className="cartName">
                <Link to={`/product/${item.product}`}>{item.name}</Link>
                <p>
                  {choiceText(item) && `${choiceText(item)}, `}
                  {rupees(item.price)} each
                </p>
                <button type="button" onClick={() => dispatch(removeItemsFromCart(item))}>
                  Remove<span className="srOnly"> {item.name}</span>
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

        <aside className="cartTotal panel">
          <p>
            Total <strong>{rupees(total)}</strong>
          </p>
          <p className="cartNote">
            {total > 1000
              ? "Shipping is free. 18% GST is added at checkout."
              : `Shipping is ${rupees(200)}, or free over ${rupees(1000)}. 18% GST is added at checkout.`}
          </p>
          <button type="button" className="btn" onClick={() => navigate("/login?redirect=/shipping")}>
            Check out
          </button>
        </aside>
      </div>
    </div>
  );
};

export default Cart;
