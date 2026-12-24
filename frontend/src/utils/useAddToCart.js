import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { addItemsToCart } from "../actions/cartAction";

// Adds to what's already in the cart, up to what's in stock
const useAddToCart = () => {
  const dispatch = useDispatch();
  const { cartItems } = useSelector((state) => state.cart);

  return async (product, quantity = 1) => {
    const inCart = cartItems.find((item) => item.product === product._id)?.quantity || 0;
    const total = Math.min(inCart + quantity, product.Stock);
    if (total === inCart) {
      toast.info(`Your cart already has all ${product.Stock} in stock`);
      return;
    }
    try {
      await dispatch(addItemsToCart(product._id, total));
      toast.success(`${product.name} is in your cart`);
    } catch {
      toast.error("That didn't reach the shop. Please try again.");
    }
  };
};

export default useAddToCart;
