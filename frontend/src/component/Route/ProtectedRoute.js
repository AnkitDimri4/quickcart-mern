import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import Loader from "../layout/Loader/Loader";

const ProtectedRoute = ({ children, isAdmin }) => {
  const { isAuthenticated, loading, user } = useSelector((state) => state.user);
  const location = useLocation();

  if (!isAuthenticated) {
    // Still asking the server who this is, right after the page opened
    if (loading !== false) return <Loader />;
    return <Navigate to={`/login?redirect=${location.pathname}`} replace />;
  }

  if (isAdmin && user?.role !== "admin") return <Navigate to="/" replace />;

  return children;
};

export default ProtectedRoute;
