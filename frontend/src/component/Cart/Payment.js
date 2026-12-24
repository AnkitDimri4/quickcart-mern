import React, { Fragment, useEffect, useRef } from "react";
import CheckoutSteps from "../Cart/CheckoutSteps";
import { useSelector, useDispatch } from "react-redux";
import MetaData from "../layout/MetaData";
import { toast } from "react-toastify";
import {
  CardNumberElement,
  CardCvcElement,
  CardExpiryElement,
  useStripe,
  useElements,
} from "@stripe/react-stripe-js";

import axios from "../../axiosIn";

import { rupees } from "../../utils/catalog";
import "../../styles/forms.css";
import CreditCardIcon from "@mui/icons-material/CreditCard";
import EventIcon from "@mui/icons-material/Event";
import VpnKeyIcon from "@mui/icons-material/VpnKey";
import { createOrder, clearErrors } from "../../actions/orderAction";
import { useNavigate } from "react-router-dom"; 

// Stripe draws these fields itself, so they take their colours from here
const cardStyle = {
  style: {
    base: { color: "#eef2f9", fontSize: "16px", iconColor: "#a3afc2", "::placeholder": { color: "#a3afc2" } },
    invalid: { color: "#ff8080", iconColor: "#ff8080" },
  },
};

const Payment = () => {
  const orderInfo = JSON.parse(sessionStorage.getItem("orderInfo"));

  const dispatch = useDispatch();
  const navigate = useNavigate(); 
  const stripe = useStripe();
  const elements = useElements();
  const payBtn = useRef(null);

  const { shippingInfo, cartItems } = useSelector((state) => state.cart);
  const { user } = useSelector((state) => state.user);
  const { error } = useSelector((state) => state.newOrder);

  const paymentData = {
    amount: Math.round(orderInfo.totalPrice * 100),
  };

  const order = {
    shippingInfo,
    orderItems: cartItems,
    itemsPrice: orderInfo.subtotal,
    taxPrice: orderInfo.tax,
    shippingPrice: orderInfo.shippingCharges,
    totalPrice: orderInfo.totalPrice,
  };

  const submitHandler = async (e) => {
    e.preventDefault();
    payBtn.current.disabled = true;

    try {
      const config = {
        headers: { "Content-Type": "application/json" },
      };

      const { data } = await axios.post("/api/v1/payment/process", paymentData, config);
      const client_secret = data.client_secret;

      if (!stripe || !elements) return;

      const result = await stripe.confirmCardPayment(client_secret, {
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

      if (result.error) {
        payBtn.current.disabled = false;
        toast.error(result.error.message);
      } else if (result.paymentIntent.status === "succeeded") {
        order.paymentInfo = {
          id: result.paymentIntent.id,
          status: result.paymentIntent.status,
        };
        dispatch(createOrder(order));
        navigate("/success"); 
      } else {
        toast.error("There's some issue while processing payment");
      }
    } catch (err) {
      payBtn.current.disabled = false;
      toast.error(err.response?.data?.message || err.message);
    }
  };

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearErrors());
    }
  }, [dispatch, error]);

  return (
    <Fragment>
      <MetaData title="Payment" />
      <CheckoutSteps activeStep={2} />
      <div className="formPage">
        <form className="form formCard" onSubmit={submitHandler}>
          <h1 className="formTitle">Pay by card</h1>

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

          <button type="submit" ref={payBtn} className="btn">
            Pay {rupees(orderInfo?.totalPrice)}
          </button>
        </form>
      </div>
    </Fragment>
  );
};

export default Payment;
