import React from "react";
import ReactDOM from "react-dom/client";
import "@fontsource-variable/archivo/standard.css";
import App from "./App";
import { Provider } from "react-redux";
import store from "./store";
import { ToastContainer, toast } from "react-toastify";
import { LOAD_USER_FAIL } from "./constants/userConstants";
import "react-toastify/dist/ReactToastify.css";
import { BrowserRouter as Router } from "react-router-dom"; 

import axios from "./axiosIn";

// Visitors may see a list that's a minute old, which is quick. Someone signed in sees every change at once.
axios.interceptors.request.use((config) => {
  if (config.method === "get" && store.getState().user.isAuthenticated) {
    config.params = { ...config.params, fresh: Date.now() };
  }
  return config;
});

// The sign-in ran out, or the password was changed on another device
axios.interceptors.response.use(undefined, (err) => {
  if (err.response?.status === 401 && store.getState().user.isAuthenticated) {
    store.dispatch({ type: LOAD_USER_FAIL });
    toast.info("You were signed out. Sign in to go on.", { toastId: "signed-out" });
  }
  return Promise.reject(err);
});

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <Provider store={store}>
    <Router> 
      <App />
    </Router>
    <ToastContainer
      position="top-right"
      autoClose={3000}
      hideProgressBar
      newestOnTop={false}
      closeOnClick
      pauseOnFocusLoss
      draggable
      pauseOnHover
      theme="light"
    />
  </Provider>
);
