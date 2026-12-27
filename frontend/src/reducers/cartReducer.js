import {
  ADD_TO_CART,
  REMOVE_CART_ITEM,
  SAVE_SHIPPING_INFO,
} from "../constants/cartConstants";
import { CREATE_ORDER_SUCCESS } from "../constants/orderConstants";
import { sameLine } from "../utils/catalog";

export const cartReducer = (
  state = { cartItems: [], shippingInfo: {} },
  action
) => {
  switch (action.type) {
    case ADD_TO_CART:
      const item = action.payload;

      const isItemExist = state.cartItems.find((i) => sameLine(i, item));

      if (isItemExist) {
        return {
          ...state,
          cartItems: state.cartItems.map((i) =>
            sameLine(i, item) ? item : i
          ),
        };
      } else {
        return {
          ...state,
          cartItems: [...state.cartItems, item],
        };
      }

    case REMOVE_CART_ITEM:
      return {
        ...state,
        cartItems: state.cartItems.filter((i) => !sameLine(i, action.payload)),
      };

    // What was bought leaves the basket
    case CREATE_ORDER_SUCCESS:
      return {
        ...state,
        cartItems: state.cartItems.filter((i) => !action.payload.orderItems.some((bought) => sameLine(i, bought))),
      };

    case SAVE_SHIPPING_INFO:
      return {
        ...state,
        shippingInfo: action.payload,
      };

    default:
      return state;
  }
};
