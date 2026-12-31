import {
  LOAD_USER_REQUEST,
  LOAD_USER_SUCCESS,
  LOAD_USER_FAIL,
  LOGOUT_SUCCESS,
  CLEAR_ERRORS,
} from "../constants/userConstants";
import axios from "../axiosIn";

// Someone signed in, or changed their account
export const signedIn = (user) => ({ type: LOAD_USER_SUCCESS, payload: user });

// Load User
export const loadUser = () => async (dispatch, getState) => {
  try {
    dispatch({ type: LOAD_USER_REQUEST });
    const { data } = await axios.get(`/api/v1/me`);
    dispatch(signedIn(data.user));
  } catch (error) {
    // While the server was waking up, they may have signed in already
    if (!getState().user.isAuthenticated) dispatch({ type: LOAD_USER_FAIL });
  }
};

// Logout User. Gives back whether it worked.
export const logout = () => async (dispatch) => {
  try {
    await axios.get(`/api/v1/logout`);
  } catch {
    return false;
  }
  dispatch({ type: LOGOUT_SUCCESS });
  return true;
};

// Clearing Errors
export const clearErrors = () => async (dispatch) => {
  dispatch({ type: CLEAR_ERRORS });
};
