import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { logout } from "../actions/userAction";

const useSignOut = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  return async () => {
    if (!(await dispatch(logout()))) {
      toast.error("That didn't reach the shop, so you're still signed in. Please try again.");
      return;
    }
    toast.success("You're signed out");
    navigate("/");
  };
};

export default useSignOut;
