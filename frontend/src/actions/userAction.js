import {
  LOAD_USER_REQUEST,
  LOAD_USER_SUCCESS,
  LOAD_USER_FAIL,
  LOGOUT_SUCCESS,
  CLEAR_ERRORS,
} from "../constants/userConstants";
import axios from "../axiosIn";
import { lookingSince, stopLooking } from "../demo/session";

// Someone signed in, or changed their account
export const signedIn = (user) => ({ type: LOAD_USER_SUCCESS, payload: user });

// Load User
export const loadUser = () => async (dispatch, getState) => {
  const since = lookingSince();
  try {
    dispatch({ type: LOAD_USER_REQUEST });
    const { data } = await axios.get(`/api/v1/me`);
    // While the server was waking up, they may have begun to look around
    if (since === lookingSince()) dispatch(signedIn(data.user));
  } catch (error) {
    // Or they may have signed in already
    if (since === lookingSince() && !getState().user.isAuthenticated) dispatch({ type: LOAD_USER_FAIL });
  }
};

// Logout User. Gives back whether it worked.
export const logout = () => async (dispatch) => {
  // Looking around ends here in the browser. Whoever was signed in before is signed in again.
  if (lookingSince()) {
    stopLooking();
    dispatch({ type: LOGOUT_SUCCESS });
    dispatch(loadUser());
    return true;
  }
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
