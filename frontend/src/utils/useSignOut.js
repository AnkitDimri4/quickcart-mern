import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { logout } from "../actions/userAction";
import { lookingSince } from "../demo/session";

const useSignOut = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  return async () => {
    const looking = lookingSince();
    if (!(await dispatch(logout()))) {
      toast.error("That didn't reach the shop, so you're still signed in. Please try again.");
      return;
    }
    toast.success(looking ? "Thanks for looking around" : "You're signed out");
    navigate("/");
  };
};

export default useSignOut;
