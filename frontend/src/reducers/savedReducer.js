import { SET_SAVED } from "../actions/savedAction";

export const savedReducer = (state = { products: [] }, action) =>
  action.type === SET_SAVED ? { products: action.payload } : state;
