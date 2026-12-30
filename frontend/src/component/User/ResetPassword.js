import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import axios from "../../axiosIn";
import { signedIn } from "../../actions/userAction";
import useSend from "../../utils/useSend";
import { LEAST, strength } from "../../utils/strength";
import Place, { Shot } from "../layout/Place";
import { TextField } from "./Fields";

// How far the bow stands out of the lock, from "easy to guess" to "very strong"
const RISE = [1, 0.84, 0.58, 0.34, 0.16];

// A lamp for each of the first characters, and a bow that sinks in as the password gets better
const Lock = ({ password, shut }) => (
  <>
    <div className={shut ? "lockBow shut" : "lockBow"} style={{ "--rise": shut ? 0 : RISE[strength(password).score] }}>
      <Shot name="lock-bow" />
    </div>
    <Shot name="lock-body" />
    {Array.from({ length: LEAST }, (_, i) => (
      <i key={i} className={i < password.length ? "lamp on" : "lamp"} style={{ "--i": i }} />
    ))}
  </>
);

const ResetPassword = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { token } = useParams();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [send, busy] = useSend();
  const same = password === confirmPassword;

  const submit = async (e) => {
    e.preventDefault();
    if (!same) {
      toast.error("The two passwords don't match");
      return;
    }
    const data = await send(
      () => axios.put(`/api/v1/password/reset/${token}`, { password, confirmPassword }),
      "Your new password works, and you're signed in"
    );
    if (!data) return;
    dispatch(signedIn(data.user));
    navigate("/account", { replace: true });
  };

  const rules = { type: "password", minLength: LEAST, autoComplete: "new-password" };
  return (
    <Place scene="lock" title="New password" over={<Lock password={password} shut={same && password.length >= LEAST} />}>
      <p className="placeLead">The better your password, the further the lock closes.</p>
      <p className="placeHint">A few words in a row work well.</p>
      <form className="form" onSubmit={submit}>
        <TextField label="New password" meter {...rules} value={password} onChange={setPassword} />
        <TextField label="The same one again" {...rules} value={confirmPassword} onChange={setConfirmPassword} />
        <button type="submit" className="btn" disabled={busy}>
          {busy ? "Saving…" : "Save password"}
        </button>
      </form>
    </Place>
  );
};

export default ResetPassword;
