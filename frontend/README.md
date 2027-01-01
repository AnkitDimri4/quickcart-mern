
---

# 🛒 QuickCart - Ecommerce Frontend

> **QuickCart** is a modern full-stack ecommerce frontend application built using **React, Redux, Material UI, Stripe payment integration, and REST API communication using Axios**.

The project provides a complete ecommerce shopping experience including product browsing, cart management, authentication, order processing, and admin dashboard.

---

## Pictures

See [before and now](../README.md#before-and-now) in the main README, or open [the live shop](https://quickcart-mern.vercel.app/).

---

## How it's put together

```mermaid
flowchart LR
  page["Page<br/>src/component"] --> action["Action or hook<br/>src/actions, src/utils"]
  action --> axios["axiosIn.js"]
  axios -->|"normal visit"| server["Server<br/>/api/v1"]
  axios -->|"looking around"| desk["demo/desk.js<br/>in this browser tab"]
  server --> action
  desk --> action
  action --> store["Redux store<br/>products, basket, person, orders"]
  store --> page
```

* **Redux** holds what several pages need: products, the basket, the signed-in person, saved things and orders. The back office asks for its own lists with small hooks (`useFetch`, `useLive`, `useSend`).
* **The basket** is also kept in the browser, so it's still there after a reload. Signing out removes orders and the address, and leaves the basket.
* **Pages that need an account** are wrapped in `component/Route`. That only decides what's shown: the server checks every request itself.
* **The checkout, the back office and Stripe** only load when they're opened.
* **Uploaded pictures** are made smaller in the browser before they're sent (`utils/picture.js`).
* **The look** is written down in the [style guide](../docs/style-guide.md).

The whole picture, with the buying and sign-in flows, is in the [main README](../README.md#architecture).

---

## Start it

```bash
npm install --legacy-peer-deps
npm start
```

It opens at `http://localhost:3000` and needs the server. Say where that runs in `frontend/.env`:

```
REACT_APP_API_URL=http://localhost:4000
```

The live site doesn't need this. `vercel.json` passes `/api` on to the server. Stripe's publishable key comes from the server too.

⚠ Never upload `.env` to GitHub.

---

## Author

**Ankit Dimri**   

Full-stack Developer
📍 Dehradun, India  

[![GitHub](https://img.shields.io/badge/GitHub-AnkitDimri4-black?logo=github)](https://github.com/AnkitDimri4)  [![LinkedIn](https://img.shields.io/badge/LinkedIn-Ankit%20Dimri-blue?logo=linkedin)](https://linkedin.com/in/ankit-dimri-a6ab98263)  [![LeetCode](https://img.shields.io/badge/LeetCode-Profile-orange?logo=leetcode)](https://leetcode.com/u/user4612MW/)  
![License](https://img.shields.io/badge/License-MIT-green)  ![Status](https://img.shields.io/badge/Status-Active-brightgreen)  ![React](https://img.shields.io/badge/React.js-18-blue?logo=react)  
![Redux](https://img.shields.io/badge/Redux-State_Management-purple?logo=redux)  ![React Router](https://img.shields.io/badge/React_Router-DOM-red?logo=reactrouter)  ![Material UI](https://img.shields.io/badge/Material_UI-Components-blue?logo=mui)  ![Axios](https://img.shields.io/badge/Axios-API_Requests-green)  ![Stripe](https://img.shields.io/badge/Stripe-Payments-purple?logo=stripe)  ![Toastify](https://img.shields.io/badge/React_Toastify-Notifications-brightgreen)

---

<div align="center">
    Created by <b>Ankit Dimri</b>© 2026
</div>  


---
