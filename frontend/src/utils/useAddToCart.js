import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { addItemsToCart } from "../actions/cartAction";
import { sameLine } from "./catalog";

// Adds to what's already in the cart, up to what's in stock
const useAddToCart = () => {
  const dispatch = useDispatch();
  const { cartItems } = useSelector((state) => state.cart);

  return async (product, quantity = 1, size) => {
    // The stock is shared by all sizes, so every size in the cart counts towards it
    const lines = cartItems.filter((item) => item.product === product._id);
    const inCart = lines.reduce((sum, item) => sum + item.quantity, 0);
    const thisLine = lines.find((item) => sameLine(item, { product: product._id, size }))?.quantity || 0;
    const extra = Math.min(quantity, product.Stock - inCart);
    if (extra < 1) {
      toast.info(`Your cart already has all ${product.Stock} in stock`);
      return;
    }
    try {
      await dispatch(addItemsToCart(product._id, thisLine + extra, size));
      toast.success(`${product.name}${size ? `, size ${size},` : ""} is in your cart`);
    } catch {
      toast.error("That didn't reach the shop. Please try again.");
    }
  };
};

export default useAddToCart;
