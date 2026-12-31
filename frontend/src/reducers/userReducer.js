import { LOAD_USER_REQUEST, LOAD_USER_SUCCESS, LOAD_USER_FAIL, LOGOUT_SUCCESS } from "../constants/userConstants";

export const userReducer = (state = { user: {} }, action) => {
  switch (action.type) {
    case LOAD_USER_REQUEST:
      return { loading: true, isAuthenticated: false };

    case LOAD_USER_SUCCESS:
      return { loading: false, isAuthenticated: true, user: action.payload };

    // Not signed in, or not any more. That's normal, so there's no message.
    case LOAD_USER_FAIL:
    case LOGOUT_SUCCESS:
      return { loading: false, isAuthenticated: false, user: null };

    default:
      return state;
  }
};

