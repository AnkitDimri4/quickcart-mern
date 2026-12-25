import axios from "../axiosIn";

export const SET_SAVED = "SET_SAVED";

const set = (products) => ({ type: SET_SAVED, payload: products });

export const loadSaved = () => async (dispatch) => {
  const { data } = await axios.get("/api/v1/me/saved");
  dispatch(set(data.products));
};

export const clearSaved = () => set([]);

// Keeps a product for later, or lets it go. The server answers with the new list.
export const toggleSaved = (id, isSaved) => async (dispatch) => {
  const { data } = await axios[isSaved ? "delete" : "put"](`/api/v1/me/saved/${id}`);
  dispatch(set(data.products));
};
