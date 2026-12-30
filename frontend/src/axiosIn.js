import axios from "axios";

// On the live site the server is asked through the site's own address, which vercel.json passes on. Safari, so every
// iPhone, only keeps the sign-in cookie that way. On your own computer REACT_APP_API_URL says where the server runs.
const local = process.env.NODE_ENV === "development" || window.location.hostname === "localhost";

const instance = axios.create({
  baseURL: local ? process.env.REACT_APP_API_URL : "",
  withCredentials: true,
});

// What to tell people when a request went wrong
export const reason = (err) => err.response?.data?.message || "That didn't reach the shop. Please try again.";

export default instance;
