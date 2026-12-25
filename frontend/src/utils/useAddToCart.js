import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { addItemsToCart } from "../actions/cartAction";
import { choiceText, sameLine } from "./catalog";

// Adds to what's already in the cart, up to what's in stock
const useAddToCart = () => {
  const dispatch = useDispatch();
  const { cartItems } = useSelector((state) => state.cart);

  return async (product, quantity = 1, choice = {}) => {
    // The stock is shared by all sizes and colours, so every one in the cart counts towards it
    const lines = cartItems.filter((item) => item.product === product._id);
    const inCart = lines.reduce((sum, item) => sum + item.quantity, 0);
    const thisLine = lines.find((item) => sameLine(item, { product: product._id, ...choice }))?.quantity || 0;
    const extra = Math.min(quantity, product.Stock - inCart);
    if (extra < 1) {
      toast.info(`Your cart already has all ${product.Stock} in stock`);
      return;
    }
    const text = choiceText(choice);
    try {
      await dispatch(addItemsToCart(product._id, thisLine + extra, choice));
      toast.success(`${product.name}${text && ` (${text})`} is in your cart`);
    } catch {
      toast.error("That didn't reach the shop. Please try again.");
    }
  };
};

export default useAddToCart;
