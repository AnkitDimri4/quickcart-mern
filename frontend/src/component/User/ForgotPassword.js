import React, { useState } from "react";
import { Link } from "react-router-dom";
import axios from "../../axiosIn";
import useSend from "../../utils/useSend";
import Place from "../layout/Place";
import { TextField } from "./Fields";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [answer, setAnswer] = useState("");
  const [send, busy] = useSend();

  const ask = async (e) => {
    e.preventDefault();
    const data = await send(() => axios.post("/api/v1/password/forgot", { email }), answer && "Sent again");
    if (data) setAnswer(data.message);
  };

  return (
    <Place scene="keys" title="Reset your password" tab="Forgot your password?">
      {answer ? (
        <>
          <p className="placeLead" role="status">
            {answer}. It works for 15 minutes.
          </p>
          <p>
            Nothing there? Look in your spam folder, or{" "}
            <button type="button" className="textButton" disabled={busy} onClick={ask}>
              send it again
            </button>
            .
          </p>
        </>
      ) : (
        <>
          <p className="placeLead">Lost the key? Tell us your email and we&rsquo;ll send a link to make a new one.</p>
          <form className="form" onSubmit={ask}>
            <TextField label="Email" type="email" autoComplete="email" value={email} onChange={setEmail} />
            <button type="submit" className="btn" disabled={busy}>
              {busy ? "Sending…" : "Email me a link"}
            </button>
            <Link to="/login">Back to sign in</Link>
          </form>
        </>
      )}
    </Place>
  );
};

export default ForgotPassword;
