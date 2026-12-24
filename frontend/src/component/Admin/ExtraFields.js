import React from "react";
import { Checkbox, FormControlLabel, TextField } from "@mui/material";

export const EMPTY_EXTRAS = { brand: "", accent: "#4a7dff", featured: false, highlights: "", specs: "" };

// The product's brand, colour, selling points and facts: the same for a new or an old product
const ExtraFields = ({ extras, onChange }) => {
  const set = (key) => (e) =>
    onChange({ ...extras, [key]: e.target.type === "checkbox" ? e.target.checked : e.target.value });

  return (
    <>
      <TextField fullWidth margin="normal" label="Brand" value={extras.brand} onChange={set("brand")} />
      <TextField
        fullWidth
        margin="normal"
        multiline
        minRows={2}
        label="Highlights"
        helperText="One on each line"
        value={extras.highlights}
        onChange={set("highlights")}
      />
      <TextField
        fullWidth
        margin="normal"
        multiline
        minRows={2}
        label="Specs"
        helperText="One on each line, such as Weight: 1.3 kg"
        value={extras.specs}
        onChange={set("specs")}
      />
      <TextField
        fullWidth
        margin="normal"
        type="color"
        label="Colour of the light behind it"
        value={extras.accent}
        onChange={set("accent")}
      />
      <FormControlLabel
        control={<Checkbox checked={extras.featured} onChange={set("featured")} />}
        label="Show it on the home page's stage"
      />
    </>
  );
};

export default ExtraFields;
