import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import axios from "../../axiosIn";
import { signedIn } from "../../actions/userAction";
import useSend from "../../utils/useSend";
import Place, { Shot } from "../layout/Place";
import { PhotoField, TextField } from "./Fields";

// A staff badge with what's in the form on it
const Badge = ({ name, photo }) => (
  <div className="badgeStrap" data-sway="">
    <Shot name="badge-card" />
    <img className="badgePhoto" src={photo || "/Profile.png"} alt="" />
    <span className="badgeName" style={{ "--letters": Math.max(name.length, 1) }}>
      {name}
    </span>
  </div>
);

const UpdateProfile = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.user);
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [avatar, setAvatar] = useState(""); // empty keeps the picture there is
  const [send, busy] = useSend();
  const photo = avatar || user.avatar?.url;

  const submit = async (e) => {
    e.preventDefault();
    const form = new FormData();
    Object.entries({ name, email, avatar }).forEach(([key, value]) => form.set(key, value));
    const data = await send(() => axios.put("/api/v1/me/update", form), "Your profile is saved");
    if (!data) return;
    dispatch(signedIn(data.user));
    navigate("/account");
  };

  return (
    <Place scene="badge" title="Edit your profile" over={<Badge name={name} photo={photo} />}>
      <form className="form" onSubmit={submit}>
        <TextField label="Name" minLength="2" maxLength="60" autoComplete="name" value={name} onChange={setName} />
        <TextField label="Email" type="email" autoComplete="email" value={email} onChange={setEmail} />
        <PhotoField photo={photo} onPick={setAvatar} />
        <button type="submit" className="btn" disabled={busy}>
          {busy ? "Saving…" : "Save changes"}
        </button>
      </form>
    </Place>
  );
};

export default UpdateProfile;
