import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import FormArt from "../layout/FormArt";
import Title from "../layout/Title";
import MetaData from "../layout/MetaData";
import { TextField } from "../User/Fields";

const Search = () => {
  const [keyword, setKeyword] = useState("");
  const navigate = useNavigate();

  const search = (e) => {
    e.preventDefault();
    const text = keyword.trim();
    navigate(text ? `/products/${encodeURIComponent(text)}` : "/products");
  };

  return (
    <div className="formPage">
      <FormArt window={4} />
      <MetaData title="Search | QuickCart" />
      <div className="formCard">
        <Title look="lens">Search the shop</Title>
        <form className="form" onSubmit={search}>
          <TextField
            label="What are you looking for?"
            type="search"
            placeholder="Laptop, shoes, Nimbus"
            required={false}
            value={keyword}
            onChange={setKeyword}
          />
          <button type="submit" className="btn">
            Search
          </button>
        </form>
      </div>
    </div>
  );
};

export default Search;
