import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Navigate } from "react-router-dom";
import { loadUser } from "../../actions/userAction";
import { lookingSince, startLooking } from "../../demo/session";
import Loader from "../layout/Loader/Loader";

// The back office for everybody: no account, and orders and people that are made up (demo/session.js)
const LookAround = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.user);

  useEffect(() => {
    if (!lookingSince()) startLooking();
    dispatch(loadUser());
  }, [dispatch]);

  return user?.demo ? <Navigate to="/admin/dashboard" replace /> : <Loader />;
};

export default LookAround;
