import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import axios from "../../axiosIn";
import { createOrder } from "../../actions/orderAction";
import useSend from "../../utils/useSend";
import MetaData from "../layout/MetaData";
import Checkout from "./Checkout";

// The last step for somebody who's only looking around. There's no card and no money, and the order goes to the made-up
// back office, where they can pack it themselves.
const NoCard = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { cartItems, shippingInfo } = useSelector((state) => state.cart);
  const [send, busy] = useSend();

  const place = () =>
    send(async () => {
      const { data } = await axios.post("/api/v1/payment/process", { items: cartItems });
      await dispatch(createOrder({ shippingInfo, paymentInfo: { id: data.client_secret } }));
      navigate("/success", { replace: true });
      return { data };
    });

  return (
    <Checkout
      step={2}
      title="No card today."
      action={
        <button type="button" className="btn" disabled={busy} onClick={place}>
          Place the order
        </button>
      }
    >
      <MetaData title="Pay | QuickCart" />
      <p className="noCard">
        You&rsquo;re looking around, so nothing is charged. The order goes to the back office like any other, and you can pack
        it there yourself. With an account of your own you&rsquo;d pay here, with one of Stripe&rsquo;s test cards.
      </p>
    </Checkout>
  );
};

export default NoCard;
