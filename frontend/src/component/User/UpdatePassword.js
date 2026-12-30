import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import axios from "../../axiosIn";
import useSend from "../../utils/useSend";
import { LEAST } from "../../utils/strength";
import Place from "../layout/Place";
import { TextField } from "./Fields";

const UpdatePassword = () => {
  const navigate = useNavigate();
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [send, busy] = useSend();

  const submit = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error("The two new passwords don't match");
      return;
    }
    const data = await send(
      () => axios.put("/api/v1/password/update", { oldPassword, newPassword, confirmPassword }),
      "Your password is changed. Other devices are signed out."
    );
    if (data) navigate("/account");
  };

  const rules = { type: "password", minLength: LEAST, autoComplete: "new-password" };
  return (
    <Place scene="keyboard" title="Change your password">
      <form className="form" onSubmit={submit}>
        <TextField label="Old password" type="password" autoComplete="current-password" value={oldPassword} onChange={setOldPassword} />
        <TextField label="New password" meter {...rules} value={newPassword} onChange={setNewPassword} />
        <TextField label="The new one again" {...rules} value={confirmPassword} onChange={setConfirmPassword} />
        <button type="submit" className="btn" disabled={busy}>
          {busy ? "Saving…" : "Change password"}
        </button>
      </form>
    </Place>
  );
};

export default UpdatePassword;
