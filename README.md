
---

# 🛒 QuickCart — MERN Stack Ecommerce Platform
- **QuickCart** is a full-stack ecommerce web application built using the **MERN Stack (MongoDB, Express.js, React.js, Node.js)**. The project demonstrates real-world ecommerce functionality including secure authentication, payment processing, product and order management, and admin dashboard analytics.
  - The **Frontend** is built using React, Redux, Material UI, and modern UI libraries to provide a responsive shopping experience.
  - The **Backend** is built using Node.js and Express.js following REST API architecture with MongoDB for database storage and JWT-based secure authentication.
---

> **Live Frontend:** [https://quickcart-mern.vercel.app/](https://quickcart-mern.vercel.app/)
> **Behind the counter:** [https://quickcart-mern.vercel.app/look-around](https://quickcart-mern.vercel.app/look-around) opens the back office without an account. Its orders and people are made up, and whatever you press only happens in your own browser.
> **Server:** on Render. The website passes everything under `/api` on to it, so there's only one address to remember.
---
## Before and now

On the left is the first version. On the right is the shop as it looks today, where every page has a design of its own.

<table>
  <tr><th width="50%">Before</th><th width="50%">Now</th></tr>
  <tr><td colspan="2"><b>Home</b>: a street of lit shop windows to walk past</td></tr>
  <tr><td><img src="docs/pictures/before/home.webp" alt="Home, before"></td><td><img src="docs/pictures/now/home.webp" alt="Home, now"></td></tr>
  <tr><td colspan="2"><b>Further down the home page</b>: every window is a scene of its own</td></tr>
  <tr><td><img src="docs/pictures/before/more.webp" alt="Further down the home page, before"></td><td><img src="docs/pictures/now/more.webp" alt="Further down the home page, now"></td></tr>
  <tr><td colspan="2"><b>All products</b>: departments with pictures, filters, offers and saved things</td></tr>
  <tr><td><img src="docs/pictures/before/products.webp" alt="All products, before"></td><td><img src="docs/pictures/now/products.webp" alt="All products, now"></td></tr>
  <tr><td colspan="2"><b>Basket</b>: the title is a trolley, and the receipt adds up as you shop</td></tr>
  <tr><td><img src="docs/pictures/before/basket.webp" alt="Basket, before"></td><td><img src="docs/pictures/now/basket.webp" alt="Basket, now"></td></tr>
  <tr><td colspan="2"><b>Paying</b>: the card stands above its fields, with the receipt beside it</td></tr>
  <tr><td><img src="docs/pictures/before/pay.webp" alt="Paying, before"></td><td><img src="docs/pictures/now/pay.webp" alt="Paying, now"></td></tr>
  <tr><td colspan="2"><b>Your orders</b>: a board, and a line that shows how far each parcel has come</td></tr>
  <tr><td><img src="docs/pictures/before/orders.webp" alt="Your orders, before"></td><td><img src="docs/pictures/now/orders.webp" alt="Your orders, now"></td></tr>
  <tr><td colspan="2"><b>Account</b>: tags on a rail lead to orders, saved things and the profile</td></tr>
  <tr><td><img src="docs/pictures/before/account.webp" alt="Account, before"></td><td><img src="docs/pictures/now/account.webp" alt="Account, now"></td></tr>
  <tr><td colspan="2"><b>Sign in</b>: the sign hangs in the shop's door</td></tr>
  <tr><td><img src="docs/pictures/before/signin.webp" alt="Sign in, before"></td><td><img src="docs/pictures/now/signin.webp" alt="Sign in, now"></td></tr>
  <tr><td colspan="2"><b>About</b>: the shop cut open, with a room for every part of the work</td></tr>
  <tr><td><img src="docs/pictures/before/about.webp" alt="About, before"></td><td><img src="docs/pictures/now/about.webp" alt="About, now"></td></tr>
  <tr><td colspan="2"><b>The foot of every page</b>: the whole shop at night, with the time in Dehradun</td></tr>
  <tr><td><img src="docs/pictures/before/footer.webp" alt="The foot of every page, before"></td><td><img src="docs/pictures/now/footer.webp" alt="The foot of every page, now"></td></tr>
</table>

<details>
<summary><b>9 more pages, before and now</b></summary>
<br>

<table>
  <tr><th width="50%">Before</th><th width="50%">Now</th></tr>
  <tr><td colspan="2"><b>Search</b>: a shop window to look into while you search</td></tr>
  <tr><td><img src="docs/pictures/before/search.webp" alt="Search, before"></td><td><img src="docs/pictures/now/search.webp" alt="Search, now"></td></tr>
  <tr><td colspan="2"><b>New account</b>: the same door, with another sign</td></tr>
  <tr><td><img src="docs/pictures/before/signup.webp" alt="New account, before"></td><td><img src="docs/pictures/now/signup.webp" alt="New account, now"></td></tr>
  <tr><td colspan="2"><b>Delivery address</b>: what you type is written on the parcel's label</td></tr>
  <tr><td><img src="docs/pictures/before/address.webp" alt="Delivery address, before"></td><td><img src="docs/pictures/now/address.webp" alt="Delivery address, now"></td></tr>
  <tr><td colspan="2"><b>Checking the order</b>: everything once more before paying</td></tr>
  <tr><td><img src="docs/pictures/before/check.webp" alt="Checking the order, before"></td><td><img src="docs/pictures/now/check.webp" alt="Checking the order, now"></td></tr>
  <tr><td colspan="2"><b>Order placed</b>: the shop says it with a neon sign</td></tr>
  <tr><td><img src="docs/pictures/before/placed.webp" alt="Order placed, before"></td><td><img src="docs/pictures/now/placed.webp" alt="Order placed, now"></td></tr>
  <tr><td colspan="2"><b>Forgotten password</b>: keys with a tag</td></tr>
  <tr><td><img src="docs/pictures/before/forgot.webp" alt="Forgotten password, before"></td><td><img src="docs/pictures/now/forgot.webp" alt="Forgotten password, now"></td></tr>
  <tr><td colspan="2"><b>Change password</b>: the words are on the keys of a keyboard</td></tr>
  <tr><td><img src="docs/pictures/before/password.webp" alt="Change password, before"></td><td><img src="docs/pictures/now/password.webp" alt="Change password, now"></td></tr>
  <tr><td colspan="2"><b>Edit profile</b>: a badge that shows the name and photo as you change them</td></tr>
  <tr><td><img src="docs/pictures/before/profile.webp" alt="Edit profile, before"></td><td><img src="docs/pictures/now/profile.webp" alt="Edit profile, now"></td></tr>
  <tr><td colspan="2"><b>Contact</b>: the title is a speech bubble</td></tr>
  <tr><td><img src="docs/pictures/before/contact.webp" alt="Contact, before"></td><td><img src="docs/pictures/now/contact.webp" alt="Contact, now"></td></tr>
</table>

</details>

### New since the first version

<table>
  <tr><td colspan="2"><img src="docs/pictures/now/find.webp" alt="The search answers while you type"><br>The search answers while you type, and a magnifying glass lies on the thing you point at</td></tr>
  <tr><td width="50%"><img src="docs/pictures/now/turn.webp" alt="Products that turn"><br>Products that turn: drag the picture to see all the way round</td><td width="50%"><img src="docs/pictures/now/collections.webp" alt="Collections, each with a shop window"><br>Collections, each with a shop window</td></tr>
  <tr><td width="50%"><img src="docs/pictures/now/collection.webp" alt="One collection"><br>One collection: its window first, then the things in it</td><td width="50%"><img src="docs/pictures/now/saved.webp" alt="Saved things"><br>Saved things</td></tr>
  <tr><td width="50%"><img src="docs/pictures/now/parcel.webp" alt="One order"><br>One order: the parcel, how far it is, and the receipt</td><td width="50%"><img src="docs/pictures/now/lock.webp" alt="New password"><br>New password: the lock closes as it gets harder to guess</td></tr>
  <tr><td width="50%"><img src="docs/pictures/now/lost.webp" alt="A page that doesn't exist"><br>A page that doesn't exist</td><td width="50%"><img src="docs/pictures/now/phone.webp" alt="The shop on a phone"><br>The shop on a phone</td></tr>
</table>

### Back office

Where the shop is run. Only people with the key get in.

<table>
  <tr><th width="50%">Before</th><th width="50%">Now</th></tr>
  <tr><td colspan="2"><b>Dashboard</b>: today's parcels on a belt, what runs low, and what sells</td></tr>
  <tr><td><img src="docs/pictures/before/admin-dashboard.webp" alt="Back office, Dashboard, before"></td><td><img src="docs/pictures/now/admin-dashboard.webp" alt="Back office, Dashboard, now"></td></tr>
  <tr><td colspan="2"><b>Products</b>: price, stock and offers are changed right in the list</td></tr>
  <tr><td><img src="docs/pictures/before/admin-products.webp" alt="Back office, Products, before"></td><td><img src="docs/pictures/now/admin-products.webp" alt="Back office, Products, now"></td></tr>
  <tr><td colspan="2"><b>One product</b>: a photo studio: its pictures hang on paper in its own colour, and its facts stand on the slate</td></tr>
  <tr><td><img src="docs/pictures/before/admin-new.webp" alt="Back office, One product, before"></td><td><img src="docs/pictures/now/admin-new.webp" alt="Back office, One product, now"></td></tr>
  <tr><td colspan="2"><b>Orders</b>: parcels to pack, on their way, and delivered</td></tr>
  <tr><td><img src="docs/pictures/before/admin-orders.webp" alt="Back office, Orders, before"></td><td><img src="docs/pictures/now/admin-orders.webp" alt="Back office, Orders, now"></td></tr>
  <tr><td colspan="2"><b>People</b>: name badges to turn round, with their orders and the key to the back office</td></tr>
  <tr><td><img src="docs/pictures/before/admin-people.webp" alt="Back office, People, before"></td><td><img src="docs/pictures/now/admin-people.webp" alt="Back office, People, now"></td></tr>
  <tr><td colspan="2"><b>Reviews</b>: five smiley buttons show who's happy and who waits for an answer</td></tr>
  <tr><td><img src="docs/pictures/before/admin-reviews.webp" alt="Back office, Reviews, before"></td><td><img src="docs/pictures/now/admin-reviews.webp" alt="Back office, Reviews, now"></td></tr>
</table>

New since the first version:

<table>
  <tr><td width="33%"><img src="docs/pictures/now/admin-order.webp" alt="Back office: One order"><br>One order: its shipping label with a barcode, and the next step</td><td width="33%"><img src="docs/pictures/now/admin-collections.webp" alt="Back office: Collections"><br>Collections: every one is a shop window, with a light to switch off</td><td width="33%"><img src="docs/pictures/now/admin-window.webp" alt="Back office: Dressing a window"><br>Dressing a window: paint it, hang things in it, and type its name on the glass</td></tr>
</table>

Personal details in the old pictures are covered. The people in the new ones are made up.

**Try it yourself:** [look around in the back office](https://quickcart-mern.vercel.app/look-around). Pack an order, change a price or dress a window.

<img src="docs/pictures/now/look-around.webp" alt="The invitation on the home page: run the shop for a while, with no account and no card">

---

##  Features

### 👤 User Features

* Every small form stands in a place of its own: the shop's door, a key with its tag, a lock, a keyboard, a staff badge
* The lock counts the letters of a new password and closes as it gets harder to guess
* User Authentication (Login / Signup using JWT cookies)
* Profile Management
* Search that answers while you type: a magnifying glass lies on the thing you point at, the arrow keys work, and a slip of the finger is forgiven ("hedfones")
* Filtering & Pagination
* Shopping Cart Management
* Order Placement System
* Secure Stripe Payment Integration
* Order History Tracking

---

### Admin Features

* Dashboard: what to pack, what runs low (refilled with one press) and what sells
* Products: price, stock and offers changed in the list, several at once, and a form like a photo studio
* Orders: packing steps, shipping labels with a barcode, and printing
* Collections: shop windows to paint, fill, put in order and switch on or off
* Reviews: five smiley buttons, and the shop's answer under a review
* People: name badges with their orders, and who has the key to the back office

---

###  UI / Frontend Features

* Responsive Design (Desktop + Mobile Friendly)
* Redux State Management
* React Router Navigation
* Material UI Components
* Toast Notifications
* Products that turn: drag the picture, or use the arrow keys, to see all the way round
* Home page: a street of lit shop windows to walk past, made of flat pictures standing at their real depth
* Sections with picture tabs, a large first photo and a sign to the next section
* One look for every page, written down in the [style guide](docs/style-guide.md), with less motion for people who ask for it
* Checkout and admin pages load only when they're opened
* A look around without an account: the whole shop runs in the visitor's browser (`frontend/src/demo`), with made-up orders and people. `desk.js` answers every request in the server's place, so nothing is sent and nothing real can be seen or changed

---

###  Backend Features

* Signing out clears the cookie, and a new password signs out every other device
* After ten wrong passwords from one place, an account is closed there for 15 minutes. The forgotten password page never says whether an email has an account
* The stock goes down when an order is paid, once, and comes back when an unsent order is deleted
* REST API Development using Express.js
* MongoDB Database Integration using Mongoose
* JWT Authentication with Secure Cookies
* Role-Based Authorization (User & Admin)
* Cloudinary Image Storage for Products & Profiles
* Error Handling Middleware
* Products with a brand, highlights, specs, sizes and an accent colour, in 13 categories
* Collections: hand-picked groups of products with a page of their own, run from the admin pages
* Colours with their own pictures, offers with the old price crossed out, and saved items for signed-in customers
* 70 sample products and 8 collections, added to a new, empty database by the server or to a shop in use by an admin's click
* Production-ready API structure

---

##  Tech Stack

### Frontend

* React.js
* Redux + Redux Thunk
* React Router DOM
* Material UI
* Axios
* Stripe Payment Integration
* React Toastify

### Backend

* Node.js
* Express.js
* MongoDB
* Mongoose ODM
* JWT Authentication
* Cloudinary Storage
* Stripe Payment Gateway

---

## Project Structure

```
quickcart-mern
│
├── frontend
│   ├── public
│   ├── src
│   │   ├── actions
│   │   ├── reducers
│   │   ├── demo          (the made-up shop for a look around)
│   │   ├── components
│   │   │   ├── Admin
│   │   │   ├── Cart
│   │   │   ├── Home
│   │   │   ├── Product
│   │   │   ├── User
│   │   │   └── layout
│   │   ├── store.js
│   │   ├── axios.js
│   │   └── App.js
│
├── backend
│   ├── controllers
│   ├── middleware
│   ├── models
│   ├── routes
│   ├── utils
│   ├── app.js
│   └── server.js
```

---

## Authentication Flow

```
React Frontend
     ↓
Axios API Calls
     ↓
Express Backend Authentication
     ↓
JWT Cookie Token
     ↓
Redux Global State Update
```

---

## Payment Integration

Paying is by card, with Stripe. The server never trusts the page with money:

* The page says which products, how many, and which size and colour. The server looks up the prices, works out the total itself and checks the stock and the address, all before the card is charged.
* If a price has changed since something went into the basket, nothing is charged. The customer goes back to the basket and sees the new price.
* An order is only saved after the server has asked Stripe whether it's paid, and only for the customer who paid. What was bought is read from the payment, not from the page.
* One payment makes one order. If the connection drops after paying, the payment page finishes the order later without charging again.
* What was bought then leaves the basket.

The code is in `backend/utils/checkout.js`, `backend/controllers/paymentController.js`, `backend/controllers/orderController.js` and `frontend/src/component/Cart/Payment.js`.

---

## Environment Variables

### Frontend `.env`

Only needed on your own computer. The live site asks its own address, and `frontend/vercel.json` passes that on to the
server. Safari only keeps the sign-in cookie that way. A new server address goes into that file.

```
REACT_APP_API_URL=https://your-backend-url.onrender.com
REACT_APP_STRIPE_KEY=your_stripe_key
```

### Backend `.env`

```
PORT=4000
DB_URI=database_connection_string
JWT_SECRET=secret_key
COOKIE_EXPIRE=7
CLOUDINARY_NAME=xxx
CLOUDINARY_API_KEY=xxx
CLOUDINARY_API_SECRET=xxx
STRIPE_SECRET_KEY=xxx
```

⚠ Never push `.env` files to GitHub.

---

## Installation

### Clone Repository

```bash
git clone https://github.com/AnkitDimri4/quickcart-mern.git
```

### Install Dependencies

Frontend:

```bash
cd frontend
npm install --legacy-peer-deps
npm start
```

Backend:

```bash
cd backend
npm install
npm run dev
```

---


## Author

**Ankit Dimri**   

Full-stack Developer
📍 Dehradun, India  

[![GitHub](https://img.shields.io/badge/GitHub-AnkitDimri4-black?logo=github)](https://github.com/AnkitDimri4)  [![LinkedIn](https://img.shields.io/badge/LinkedIn-Ankit%20Dimri-blue?logo=linkedin)](https://linkedin.com/in/ankit-dimri-a6ab98263)  [![LeetCode](https://img.shields.io/badge/LeetCode-Profile-orange?logo=leetcode)](https://leetcode.com/u/user4612MW/)   

![JavaScript](https://img.shields.io/badge/Language-JavaScript-yellow?logo=javascript) ![Node.js](https://img.shields.io/badge/Backend-Node.js-green?logo=node.js) ![Express.js](https://img.shields.io/badge/Framework-Express-black?logo=express) ![MongoDB](https://img.shields.io/badge/Database-MongoDB-green?logo=mongodb) ![Status](https://img.shields.io/badge/Status-Active-brightgreen) ![Version](https://img.shields.io/badge/Version-1.0-blue) 

![React](https://img.shields.io/badge/React.js-18-blue?logo=react)  ![Redux](https://img.shields.io/badge/Redux-State_Management-purple?logo=redux)  ![React Router](https://img.shields.io/badge/React_Router-DOM-red?logo=reactrouter)  ![Material UI](https://img.shields.io/badge/Material_UI-Components-blue?logo=mui)  ![Axios](https://img.shields.io/badge/Axios-API_Requests-green)  ![Stripe](https://img.shields.io/badge/Stripe-Payments-purple?logo=stripe)  ![Toastify](https://img.shields.io/badge/React_Toastify-Notifications-brightgreen)

![License](https://img.shields.io/badge/License-MIT-green)  ![Status](https://img.shields.io/badge/Status-Active-brightgreen) 

---

<div align="center">
    Created by <b>Ankit Dimri</b> © 2026
</div>

---

