import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import axios from "../../axiosIn";
import { signedIn } from "../../actions/userAction";
import useSend from "../../utils/useSend";
import Place, { Shot } from "../layout/Place";
import { PhotoField, TextField } from "./Fields";
import "./LoginSignUp.css";

// Hangs on the shop's door and turns round when you're new here
const DoorSign = ({ isNew }) => (
  <div className="doorHook" data-sway="">
    <div className={isNew ? "doorSign turned" : "doorSign"}>
      <Shot name="door-welcome" />
      <Shot name="door-new" className="otherSide" />
    </div>
  </div>
);

const LoginSignUp = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { search } = useLocation();
  const { isAuthenticated } = useSelector((state) => state.user);
  const [isNew, setIsNew] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [avatar, setAvatar] = useState("");
  const [send, busy] = useSend();

  // Only to a page of this shop
  const asked = new URLSearchParams(search).get("redirect") || "";
  const next = /^\/(?![/\\])/.test(asked) ? asked : "/account";

  useEffect(() => {
    if (isAuthenticated) navigate(next, { replace: true });
  }, [isAuthenticated, navigate, next]);

  const submit = async (e) => {
    e.preventDefault();
    const form = new FormData();
    Object.entries({ name, email, password, avatar }).forEach(([key, value]) => form.set(key, value));
    const data = await send(() =>
      isNew ? axios.post("/api/v1/register", form) : axios.post("/api/v1/login", { email, password })
    );
    if (data) dispatch(signedIn(data.user));
  };

  return (
    <Place
      scene="door"
      title={isNew ? "Make an account" : "Welcome back"}
      tab={isNew ? "Make an account" : "Sign in"}
      over={<DoorSign isNew={isNew} />}
    >
      <div className="authTabs">
        <button type="button" aria-pressed={!isNew} onClick={() => setIsNew(false)}>
          Sign in
        </button>
        <button type="button" aria-pressed={isNew} onClick={() => setIsNew(true)}>
          New here
        </button>
      </div>
      <form className="form" onSubmit={submit}>
        {isNew && (
          <TextField label="Name" minLength="2" maxLength="60" autoComplete="name" value={name} onChange={setName} />
        )}
        <TextField label="Email" type="email" autoComplete="email" value={email} onChange={setEmail} />
        <TextField
          key={isNew ? "new" : "known"}
          label="Password"
          type="password"
          meter={isNew}
          minLength={isNew ? "8" : undefined}
          autoComplete={isNew ? "new-password" : "current-password"}
          value={password}
          onChange={setPassword}
        />
        {isNew ? (
          <PhotoField photo={avatar} onPick={setAvatar} />
        ) : (
          <Link to="/password/forgot">Forgot your password?</Link>
        )}
        <button type="submit" className="btn" disabled={busy}>
          {busy ? "One moment…" : isNew ? "Create account" : "Sign in"}
        </button>
      </form>
      <p className="lookIn">
        Only looking? <Link to="/look-around">See the back office</Link> without an account.
      </p>
    </Place>
  );
};

export default LoginSignUp;
