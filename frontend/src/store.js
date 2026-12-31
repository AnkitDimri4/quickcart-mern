import { createStore, combineReducers, applyMiddleware } from "redux";
import thunk from "redux-thunk";
import { composeWithDevTools } from "redux-devtools-extension";
import { newReviewReducer, productDetailsReducer, productsReducer } from "./reducers/productReducer";

import { userReducer } from "./reducers/userReducer";

import { LOAD_USER_FAIL, LOGOUT_SUCCESS } from "./constants/userConstants";
import { cartReducer } from "./reducers/cartReducer";
import { savedReducer } from "./reducers/savedReducer";
import { myOrdersReducer, newOrderReducer, orderDetailsReducer } from "./reducers/orderReducer";

const reducer = combineReducers({
  products: productsReducer,
  productDetails: productDetailsReducer,
  user: userReducer,
  cart: cartReducer,
  saved: savedReducer,
  newOrder: newOrderReducer,
  myOrders: myOrdersReducer,
  orderDetails: orderDetailsReducer,
  newReview: newReviewReducer,
});

// Someone who's no longer signed in leaves nothing of theirs behind: no orders, no address. Only the basket stays.
const forgetful = (state, action) => {
  if (![LOGOUT_SUCCESS, LOAD_USER_FAIL].includes(action.type)) return reducer(state, action);
  const { products, productDetails, cart } = state;
  if (action.type === LOAD_USER_FAIL) return reducer({ products, productDetails, cart }, action);
  localStorage.removeItem("shippingInfo");
  return reducer({ products, productDetails, cart: { ...cart, shippingInfo: {} } }, action);
};

let initialState = {
  cart: {
    cartItems: localStorage.getItem("cartItems")
      ? JSON.parse(localStorage.getItem("cartItems"))
      : [],
    shippingInfo: localStorage.getItem("shippingInfo")
      ? JSON.parse(localStorage.getItem("shippingInfo"))
      : {},
  },
};

const middleware = [thunk];

const store = createStore(
  forgetful,
  initialState,
  composeWithDevTools(applyMiddleware(...middleware))
);

export default store;
