import {
  ADD_TO_CART,
  REMOVE_CART_ITEM,
  SAVE_SHIPPING_INFO,
} from "../constants/cartConstants";
import axios from "../axiosIn";

// Add to Cart
export const addItemsToCart = (id, quantity, { size, color } = {}) => async (dispatch, getState) => {
  const { data } = await axios.get(`/api/v1/product/${id}`, { params: { fresh: Date.now() } });

  const { images, colors = [] } = data.product;
  const picture = colors.find(({ name }) => name === color)?.picture || 0;

  dispatch({
    type: ADD_TO_CART,
    payload: {
      product: data.product._id,
      name: data.product.name,
      price: data.product.price,
      image: (images[picture] || images[0])?.url,
      stock: data.product.Stock,
      quantity,
      ...(size && { size }),
      ...(color && { color }),
    },
  });

  localStorage.setItem("cartItems", JSON.stringify(getState().cart.cartItems));
};

// REMOVE FROM CART
export const removeItemsFromCart = (line) => async (dispatch, getState) => {
  dispatch({
    type: REMOVE_CART_ITEM,
    payload: line,
  });

  localStorage.setItem("cartItems", JSON.stringify(getState().cart.cartItems));
};

// Asks the shop again about everything in the basket: a price or the stock may have changed since it went in. What
// isn't sold any more comes out, and this gives back the names.
export const refreshCart = () => async (dispatch, getState) => {
  const gone = [];
  await Promise.all(
    getState().cart.cartItems.map((item) =>
      dispatch(addItemsToCart(item.product, item.quantity, item)).catch((err) => {
        if (err.response?.status !== 404) throw err;
        dispatch(removeItemsFromCart(item));
        gone.push(item.name);
      })
    )
  );
  return gone;
};

// SAVE SHIPPING INFO
export const saveShippingInfo = (data) => async (dispatch) => {
  dispatch({
    type: SAVE_SHIPPING_INFO,
    payload: data,
  });

  localStorage.setItem("shippingInfo", JSON.stringify(data));
};
