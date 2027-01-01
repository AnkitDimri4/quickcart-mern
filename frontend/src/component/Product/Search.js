import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import FormArt from "../layout/FormArt";
import Title from "../layout/Title";
import MetaData from "../layout/MetaData";
import Finds from "../layout/Finds";
import { TextField } from "../User/Fields";
import useFinder from "../../utils/useFinder";

const Search = () => {
  const [keyword, setKeyword] = useState("");
  const navigate = useNavigate();
  const finder = useFinder(keyword);

  const search = (e) => {
    e.preventDefault();
    navigate(finder.all);
  };

  return (
    <div className="formPage">
      <FormArt window={4} />
      <MetaData title="Search | QuickCart" />
      <div className="formCard">
        <Title look="lens">Search the shop</Title>
        <form className="form" onSubmit={search} {...finder.around}>
          <TextField
            label="What are you looking for?"
            type="search"
            placeholder="Laptop, shoes, Nimbus"
            required={false}
            value={keyword}
            onChange={setKeyword}
            {...finder.field}
          />
          {finder.open ? (
            <Finds {...finder.finds} />
          ) : (
            <button type="submit" className="btn">
              Search
            </button>
          )}
        </form>
      </div>
    </div>
  );
};

export default Search;
