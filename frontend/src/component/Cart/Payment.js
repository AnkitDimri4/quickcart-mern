import React, { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Navigate, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  CardNumberElement,
  CardCvcElement,
  CardExpiryElement,
  useStripe,
  useElements,
} from "@stripe/react-stripe-js";
import CreditCardIcon from "@mui/icons-material/CreditCard";
import EventIcon from "@mui/icons-material/Event";
import VpnKeyIcon from "@mui/icons-material/VpnKey";
import axios from "../../axiosIn";
import { refreshCart } from "../../actions/cartAction";
import { createOrder } from "../../actions/orderAction";
import { rupees } from "../../utils/catalog";
import totals from "../../utils/totals";
import MetaData from "../layout/MetaData";
import Checkout from "./Checkout";
import "../../styles/forms.css";

// Stripe draws these fields itself, so they take their colours from here
const cardStyle = {
  style: {
    base: { color: "#14171c", fontSize: "16px", iconColor: "#555e65", "::placeholder": { color: "#555e65" } },
    invalid: { color: "#b3261e", iconColor: "#b3261e" },
  },
};

// The payment that was started last. It's noted before the card is charged and forgotten when its order is saved, so a
// lost connection or a closed page can't lose a paid order, or charge someone twice.
const STARTED = "paymentStarted";

const Payment = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const stripe = useStripe();
  const elements = useElements();
  const working = useRef(false);
  const [busy, setBusy] = useState(false);
  const [paid, setPaid] = useState(null); // a payment that was charged, but whose order isn't saved yet

  const { shippingInfo, cartItems } = useSelector((state) => state.cart);
  const { user } = useSelector((state) => state.user);
  const { order } = useSelector((state) => state.newOrder);
  const { totalPrice } = totals(cartItems);

  // Saves the order for a payment. False when it was never paid.
  const finish = useCallback(
    async (id) => {
      let saved = true;
      try {
        await dispatch(createOrder({ shippingInfo, paymentInfo: { id } }));
      } catch (err) {
        if (![402, 404].includes(err.response?.status)) throw err;
        saved = false;
      }
      // Another tab may have started a newer one
      if (localStorage.getItem(STARTED) === id) localStorage.removeItem(STARTED);
      if (saved) navigate("/success", { replace: true });
      return saved;
    },
    [dispatch, navigate, shippingInfo]
  );

  const finishLast = useCallback(async () => {
    const id = localStorage.getItem(STARTED);
    return Boolean(id) && finish(id);
  }, [finish]);

  // Someone may come back to this page after paying, with the order still to be saved
  useEffect(() => {
    finishLast().catch(() => {});
  }, [finishLast]);

  const pay = async () => {
    // When the last try did go through after all, this saves its order instead of charging again
    if (await finishLast()) return;

    const { data } = await axios.post("/api/v1/payment/process", {
      items: cartItems.map(({ product, quantity, size, color }) => ({ product, quantity, size, color })),
      shippingInfo,
      amount: Math.round(totalPrice * 100),
    });
    const id = data.client_secret.split("_secret_")[0];
    localStorage.setItem(STARTED, id);

    const { error } = await stripe.confirmCardPayment(data.client_secret, {
      payment_method: {
        card: elements.getElement(CardNumberElement),
        billing_details: {
          name: user.name,
          email: user.email,
          address: {
            line1: shippingInfo.address,
            city: shippingInfo.city,
            state: shippingInfo.state,
            postal_code: shippingInfo.pinCode,
            country: shippingInfo.country,
          },
        },
      },
    });
    if (error) throw error;

    try {
      if (await finish(id)) return;
    } catch {
      setPaid(id);
      return;
    }
    throw new Error("This payment hasn't gone through. Please try again.");
  };

  const saveAgain = async () => {
    if (!(await finish(paid))) setPaid(null);
  };

  // One thing at a time, and a message when it goes wrong
  const run = (job) => async (e) => {
    e.preventDefault();
    if (working.current) return; // a second click can come before the button is switched off
    working.current = true;
    setBusy(true);
    try {
      await job();
    } catch (err) {
      const message = err.request && !err.response ? "That didn't reach the shop. Please try again." : err.message;

      // The shop has changed since something went into the basket: bring it up to date and show it
      if (err.response?.status === 409) {
        const gone = await dispatch(refreshCart()).catch(() => []);
        navigate("/cart");
        toast.error(gone.length ? `Not sold any more, so out of your basket: ${gone.join(", ")}` : err.response.data.message);
      } else {
        toast.error(err.response?.data?.message || message);
      }
    } finally {
      working.current = false;
      setBusy(false);
    }
  };

  if (!cartItems.length) return <Navigate to={order ? "/success" : "/cart"} replace />;

  return (
    <Checkout step={2} title={paid ? "Paid by card" : "Pay by card"}>
      <MetaData title="Payment | QuickCart" />
      {paid ? (
        <form className="form" onSubmit={run(saveAgain)}>
          <p role="alert">
            Your payment went through, but the order hasn&rsquo;t reached us yet. Press the button to finish it. You
            won&rsquo;t be charged again.
          </p>
          <button type="submit" className="btn" disabled={busy} autoFocus>
            Finish my order
          </button>
        </form>
      ) : (
        <form className="form" onSubmit={run(pay)}>
          <div>
            <CreditCardIcon />
            <CardNumberElement className="paymentInput" options={cardStyle} />
          </div>

          <div>
            <EventIcon />
            <CardExpiryElement className="paymentInput" options={cardStyle} />
          </div>

          <div>
            <VpnKeyIcon />
            <CardCvcElement className="paymentInput" options={cardStyle} />
          </div>

          <button type="submit" className="btn" disabled={!stripe || busy}>
            Pay {rupees(totalPrice)}
          </button>
        </form>
      )}
    </Checkout>
  );
};

export default Payment;
