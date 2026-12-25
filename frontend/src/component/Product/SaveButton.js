import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import FavoriteIcon from "@mui/icons-material/Favorite";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import { toast } from "react-toastify";
import { toggleSaved } from "../../actions/savedAction";
import "./SaveButton.css";

const SaveButton = ({ product }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const { isAuthenticated } = useSelector((state) => state.user);
  const isSaved = useSelector((state) => state.saved.products.some(({ _id }) => _id === product._id));

  const change = async () => {
    if (!isAuthenticated) {
      toast.info("Sign in to save things for later");
      return navigate(`/login?redirect=/product/${product._id}`);
    }
    setBusy(true);
    try {
      await dispatch(toggleSaved(product._id, isSaved));
    } catch {
      toast.error("That didn't reach the shop. Please try again.");
    }
    return setBusy(false);
  };

  return (
    <button
      type="button"
      className="saveBtn"
      aria-pressed={isSaved}
      aria-label={`Save ${product.name} for later`}
      disabled={busy}
      onClick={change}
    >
      {isSaved ? <FavoriteIcon /> : <FavoriteBorderIcon />}
    </button>
  );
};

export default SaveButton;
