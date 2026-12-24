import React, { Fragment, useEffect } from "react";
import { useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom"; 
import MetaData from "../layout/MetaData";
import Loader from "../layout/Loader/Loader";
import "./Profile.css";

const Profile = () => {
  const navigate = useNavigate();
  const { user, loading, isAuthenticated } = useSelector((state) => state.user);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/login"); 
    }
  }, [isAuthenticated, navigate]);

  return (
    <Fragment>
      {loading ? (
        <Loader />
      ) : (
        <Fragment>
          <MetaData title={`${user?.name}'s Profile`} />

          <div className="profileContainer">
            <div className="profileCard">
              <div className="profileLeft">
                
                <img src={user?.avatar?.url || "/Profile.png"} alt="" />
                <h1>{user?.name}</h1>
                <Link to="/me/update">Edit profile</Link>
              </div>

              <div className="profileRight">
                

                <div className="profileInfo">
                  <h4>Email</h4>
                  <p>{user?.email}</p>
                </div>

                <div className="profileInfo">
                  <h4>Here since</h4>
                  <p>{user?.createdAt?.substring(0, 10)}</p>
                </div>

                <div className="profileActions">
                  <Link to="/orders">Your orders</Link>
                  <Link to="/password/update">Change password</Link>
                </div>
              </div>
            </div>
          </div>
        </Fragment>
      )}
    </Fragment>
  );
};

export default Profile;
