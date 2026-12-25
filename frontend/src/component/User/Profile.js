import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { logout } from "../../actions/userAction";
import { myOrders } from "../../actions/orderAction";
import Loader from "../layout/Loader/Loader";
import MetaData from "../layout/MetaData";
import Rail from "./Rail";
import Title from "../layout/Title";
import "../Product/Products.css";
import "./Profile.css";

const month = new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric" });
const things = (n, one) => `${n} ${one}${n === 1 ? "" : "s"}`;

const Profile = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, loading, isAuthenticated } = useSelector((state) => state.user);
  const saved = useSelector((state) => state.saved.products);
  const { orders = [] } = useSelector((state) => state.myOrders);

  useEffect(() => {
    if (isAuthenticated) dispatch(myOrders());
    else navigate("/login");
  }, [dispatch, isAuthenticated, navigate]);

  if (loading || !user) return <Loader />;

  const newest = [...orders].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0];
  const kept = saved[saved.length - 1];

  const tags = [
    {
      name: "Your orders",
      text: newest ? `The last one: ${(newest.orderStatus || "processing").toLowerCase()}` : "Nothing on its way yet",
      to: "/orders",
      photo: newest?.orderItems?.[0]?.image || "/shop/suitcase-a.webp",
      mark: orders.length > 0 && things(orders.length, "order"),
    },
    {
      name: "Saved",
      text: kept ? "Kept for later" : "Tap a heart and it hangs here",
      to: "/saved",
      photo: kept?.image || kept?.images?.[0]?.url || "/shop/flower-boot-a.webp",
      mark: saved.length > 0 && things(saved.length, "thing"),
    },
    {
      name: "Edit profile",
      text: "Your name, email and picture",
      to: "/me/update",
      photo: /^(https?:)?\//.test(user.avatar?.url || "") ? user.avatar.url : "/shop/cream-shades-a.webp",
    },
    { name: "Password", text: "Change it from time to time", to: "/password/update", photo: "/shop/cube-a.webp" },
    ...(user.role === "admin"
      ? [{ name: "Back office", text: "Products, orders and people", to: "/admin/dashboard", photo: "/shop/street/3-still.webp" }]
      : []),
  ];

  const signOut = async () => {
    await dispatch(logout());
    toast.success("You're signed out");
    navigate("/");
  };

  return (
    <div className="railPage">
      <MetaData title="Your account | QuickCart" />
      <div className="wrap railHead">
        <Title look="wall">Hello, {user.name.split(" ")[0]}.</Title>
        <p>
          {user.email}
          {user.createdAt && <span>A customer since {month.format(new Date(user.createdAt))}</span>}
        </p>
        <button type="button" className="btn light" onClick={signOut}>
          Sign out
        </button>
      </div>
      <Rail label="Your account" tags={tags} />
    </div>
  );
};

export default Profile;
