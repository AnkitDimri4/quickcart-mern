import React, { useEffect } from "react";
import { useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import Loader from "../layout/Loader/Loader";
import MetaData from "../layout/MetaData";
import "../layout/About/About.css";
import "../Product/Products.css";
import "./Profile.css";

const month = new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric" });

const Profile = () => {
  const navigate = useNavigate();
  const { user, loading, isAuthenticated } = useSelector((state) => state.user);
  const saved = useSelector((state) => state.saved.products.length);

  useEffect(() => {
    if (!isAuthenticated) navigate("/login");
  }, [isAuthenticated, navigate]);

  if (loading || !user) return <Loader />;

  const places = [
    ["Your orders", "Every order, and where it is now", "/orders"],
    ["Saved", saved ? `${saved} thing${saved === 1 ? "" : "s"} for later` : "Nothing yet", "/saved"],
    ["Edit profile", "Your name, email and picture", "/me/update"],
    ["Password", "Change it from time to time", "/password/update"],
    ...(user.role === "admin" ? [["Back office", "Products, windows, orders and people", "/admin/dashboard"]] : []),
  ];

  return (
    <div className="wrap shopPage profilePage">
      <MetaData title="Your account | QuickCart" />
      <div className="profileHead">
        <h1 className="shopTitle">Hello, {user.name.split(" ")[0]}.</h1>
        {user.avatar?.url && <img src={user.avatar.url} alt="" width="190" height="238" />}
      </div>
      <p>
        {user.email}
        {user.createdAt && `, a customer since ${month.format(new Date(user.createdAt))}`}
      </p>
      <nav className="ruledList" aria-label="Your account">
        {places.map(([name, text, to]) => (
          <Link key={to} to={to}>
            <strong>{name}</strong>
            <span>{text}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
};

export default Profile;
