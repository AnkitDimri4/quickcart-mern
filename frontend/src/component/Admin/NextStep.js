import React from "react";
import axios from "../../axiosIn";
import { customer, STEPS } from "../../utils/office";
import useSend from "../../utils/useSend";
import AskTwice from "./AskTwice";

// The button that takes an order one step further
const NextStep = ({ order, onChange }) => {
  const [send, busy] = useSend();
  const { next, button, ask, news } = STEPS[order.orderStatus];
  if (!next) return null;

  const go = async () => {
    const data = await send(
      () => axios.put(`/api/v1/admin/order/${order._id}`, { status: next }),
      `The order for ${customer(order)} ${news}`
    );
    if (data) onChange({ ...data.order, user: order.user });
  };

  return (
    <AskTwice question={ask} onYes={go} busy={busy}>
      {button}
    </AskTwice>
  );
};

export default NextStep;
