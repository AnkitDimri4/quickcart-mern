import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { Country, State } from "country-state-city";
import { saveShippingInfo } from "../../actions/cartAction";
import MetaData from "../layout/MetaData";
import { addressLine } from "../../utils/catalog";
import { ChoiceField, TextField } from "../User/Fields";
import Checkout from "./Checkout";
import "../../styles/forms.css";

const COUNTRIES = Country.getAllCountries().map(({ isoCode, name }) => [isoCode, name]);
const statesOf = (country) => State.getStatesOfCountry(country);

const Shipping = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { shippingInfo } = useSelector((state) => state.cart);
  const { user } = useSelector((state) => state.user);
  const [form, setForm] = useState(() => {
    // Nobody has to type an address while they only look around
    const known = user.demo && !shippingInfo.address ? user.place : shippingInfo;
    const { address = "", city = "", state = "", country = "", pinCode = "", phoneNo = "" } = known;
    // An address from before states were kept by name says "UT" for Uttarakhand
    const inList = statesOf(country).find(({ name, isoCode }) => name === state || isoCode === state);
    return { address, city, state: inList?.name || "", country, pinCode, phoneNo };
  });
  const set = (key) => (value) => setForm({ ...form, [key]: value });
  const { country } = form;
  const states = statesOf(country);
  const inIndia = country === "IN";

  const submit = (e) => {
    e.preventDefault();
    dispatch(saveShippingInfo(form));
    navigate("/order/confirm");
  };

  return (
    // The address is written on the parcel's label while it's typed
    <Checkout step={0} title="Where should it go?" below={<span className="labelTyped" aria-hidden="true">{addressLine(form)}</span>}>
      <MetaData title="Where should it go? | QuickCart" />
      <form className="form pairs" onSubmit={submit}>
        <TextField label="Address" maxLength="300" autoComplete="street-address" value={form.address} onChange={set("address")} />
        <ChoiceField
          half
          label="Country"
          autoComplete="country"
          options={COUNTRIES}
          value={country}
          onChange={(code) => setForm({ ...form, country: code, state: "" })}
        />
        {states.length > 0 && (
          <ChoiceField
            half
            label="State"
            autoComplete="address-level1"
            options={states.map(({ name }) => [name, name])}
            value={form.state}
            onChange={set("state")}
          />
        )}
        <TextField half label="City" maxLength="100" autoComplete="address-level2" value={form.city} onChange={set("city")} />
        {/* Other countries have letters in theirs, or none at all */}
        <TextField
          half
          label={inIndia || !country ? "PIN code" : "Postcode, if there is one"}
          required={inIndia}
          inputMode={inIndia ? "numeric" : "text"}
          pattern={inIndia ? "[1-9][0-9]{5}" : "[A-Za-z0-9 \\-]{3,12}"}
          title={inIndia ? "Six digits" : "Three to twelve letters and numbers"}
          autoComplete="postal-code"
          value={form.pinCode}
          onChange={set("pinCode")}
        />
        <TextField
          label="Phone number"
          type="tel"
          pattern="\+?[0-9 \-]{7,15}"
          title="Seven to fifteen digits. It can start with + and the country's code."
          autoComplete="tel"
          value={form.phoneNo}
          onChange={set("phoneNo")}
        />
        <button type="submit" className="btn">
          Continue
        </button>
      </form>
    </Checkout>
  );
};

export default Shipping;
