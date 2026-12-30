import React, { useEffect } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import Loader from "../layout/Loader/Loader";

// The back office is closed to customers: home, with a word about why
const StaffOnly = () => {
  useEffect(() => {
    toast.info("That page is only for the people who run the shop.", { toastId: "staff" });
  }, []);
  return <Navigate to="/" replace />;
};

const ProtectedRoute = ({ children, isAdmin }) => {
  const { isAuthenticated, loading, user } = useSelector((state) => state.user);
  const location = useLocation();

  if (!isAuthenticated) {
    // Still asking the server who this is, right after the page opened
    if (loading !== false) return <Loader />;
    return <Navigate to={`/login?redirect=${encodeURIComponent(location.pathname + location.search)}`} replace />;
  }

  if (isAdmin && user?.role !== "admin") return <StaffOnly />;

  return children;
};

export default ProtectedRoute;
