import React, { Fragment, useState, useEffect } from "react";
import "../../styles/forms.css";
import "./LoginSignUp.css";
import FormArt from "../layout/FormArt";
import Title from "../layout/Title";
import Loader from "../layout/Loader/Loader";
import { Link, useNavigate, useLocation } from "react-router-dom";

// MUI icons
import MailOutlineIcon from "@mui/icons-material/MailOutline";
import LockOpenIcon from "@mui/icons-material/LockOpen";
import FaceIcon from "@mui/icons-material/Face";

// Redux
import { useDispatch, useSelector } from "react-redux";
import { clearErrors, login, register } from "../../actions/userAction";

// Toastify
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const LoginSignUp = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const { error, loading, isAuthenticated } = useSelector(
    (state) => state.user,
  );

  const [activeTab, setActiveTab] = useState("login");

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  const [user, setUser] = useState({ name: "", email: "", password: "" });
  const { name, email, password } = user;

  const [avatar, setAvatar] = useState("");
  const [avatarPreview, setAvatarPreview] = useState("/Profile.png");

  const redirect =
    new URLSearchParams(location.search).get("redirect") || "/account";

  // Login submit
  const loginSubmit = (e) => {
    e.preventDefault();
    dispatch(login(loginEmail, loginPassword));
  };

  // Register submit
  const registerSubmit = (e) => {
    e.preventDefault();
    const myForm = new FormData();
    myForm.set("name", name);
    myForm.set("email", email);
    myForm.set("password", password);
    myForm.set("avatar", avatar);
    dispatch(register(myForm));
  };

  const registerDataChange = (e) => {
    if (e.target.name === "avatar") {
      const reader = new FileReader();
      reader.onload = () => {
        if (reader.readyState === 2) {
          setAvatarPreview(reader.result);
          setAvatar(reader.result);
        }
      };
      if (e.target.files[0]) reader.readAsDataURL(e.target.files[0]);
    } else {
      setUser({ ...user, [e.target.name]: e.target.value });
    }
  };

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearErrors());
    }

    if (isAuthenticated) {
      navigate(redirect.startsWith("/") && !redirect.startsWith("//") ? redirect : "/account");
    }
  }, [dispatch, error, isAuthenticated, navigate, redirect]);

  return (
    <Fragment>
      {loading ? (
        <Loader />
      ) : (
        <div className="formPage">
          <FormArt window={1} />
          <div className="formCard">
            <Title key={activeTab} look={activeTab === "login" ? "door" : "door-back"}>
              {activeTab === "login" ? "Welcome back" : "Make an account"}
            </Title>

            {/* TABS */}
            <div className="authTabs">
              <button type="button" aria-pressed={activeTab === "login"} onClick={() => setActiveTab("login")}>
                Sign in
              </button>

              <button type="button" aria-pressed={activeTab === "register"} onClick={() => setActiveTab("register")}>
                New here
              </button>
            </div>

            {/* LOGIN FORM */}
            {activeTab === "login" && (
              <form className="form" onSubmit={loginSubmit}>
                <div>
                  <MailOutlineIcon />
                  <input
                    type="email"
                    placeholder="Email"
                    aria-label="Email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                  />
                </div>

                <div>
                  <LockOpenIcon />
                  <input
                    type="password"
                    placeholder="Password"
                    aria-label="Password"
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                  />
                </div>

                <Link to="/password/forgot">Forgot your password?</Link>

                <button type="submit" className="btn">
                  Sign in
                </button>
              </form>
            )}

            {/* REGISTER FORM */}
            {activeTab === "register" && (
              <form
                className="form"
                encType="multipart/form-data"
                onSubmit={registerSubmit}
              >
                <div>
                  <FaceIcon />
                  <input
                    type="text"
                    placeholder="Name"
                    aria-label="Name"
                    minLength="4"
                    maxLength="30"
                    required
                    name="name"
                    value={name}
                    onChange={registerDataChange}
                  />
                </div>

                <div>
                  <MailOutlineIcon />
                  <input
                    type="email"
                    placeholder="Email"
                    aria-label="Email"
                    required
                    name="email"
                    value={email}
                    onChange={registerDataChange}
                  />
                </div>

                <div>
                  <LockOpenIcon />
                  <input
                    type="password"
                    placeholder="Password, 8 characters or more"
                    aria-label="Password, 8 characters or more"
                    minLength="8"
                    required
                    name="password"
                    value={password}
                    onChange={registerDataChange}
                  />
                </div>

                <div className="avatarPick">
                  <img src={avatarPreview} alt="Avatar Preview" />
                  <input
                    type="file"
                    aria-label="Photo"
                    name="avatar"
                    accept="image/*"
                    onChange={registerDataChange}
                  />
                </div>

                <button type="submit" className="btn">
                  Create account
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </Fragment>
  );
};

export default LoginSignUp;
