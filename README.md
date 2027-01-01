
---

# 🛒 QuickCart — MERN Stack Ecommerce Platform
- **QuickCart** is a full-stack ecommerce web application built using the **MERN Stack (MongoDB, Express.js, React.js, Node.js)**. The project demonstrates real-world ecommerce functionality including secure authentication, payment processing, product and order management, and admin dashboard analytics.
  - The **Frontend** is built using React, Redux, Material UI, and modern UI libraries to provide a responsive shopping experience.
  - The **Backend** is built using Node.js and Express.js following REST API architecture with MongoDB for database storage and JWT-based secure authentication.
---

> **Live Frontend:** [https://quickcart-mern.vercel.app/](https://quickcart-mern.vercel.app/)
> **Behind the counter:** [https://quickcart-mern.vercel.app/look-around](https://quickcart-mern.vercel.app/look-around) opens the back office without an account. Its orders and people are made up, and whatever you press only happens in your own browser.
> **Server:** on Render. The website passes everything under `/api` on to it, so there's only one address to remember.

**On this page:** [Before and now](#before-and-now) · [Features](#features) · [Tech stack](#tech-stack) · [Architecture](#architecture) · [How it works](#how-it-works) · [Data](#data) · [Safety](#safety) · [API](#api) · [Run it yourself](#run-it-on-your-own-computer) · [If the shop grows](#if-the-shop-grows)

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

## Features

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

## Tech Stack

| Part | Built with |
| --- | --- |
| Website | React 18, Redux with Redux Thunk, React Router 6, Material UI, Axios, React Toastify |
| Server | Node.js, Express 4, Mongoose |
| Database | MongoDB Atlas |
| Payments | Stripe (Payment Intents and card fields drawn by Stripe) |
| Uploaded pictures | Cloudinary |
| Emails | Nodemailer, over SMTP |
| Sign-in | JWT in an httpOnly cookie, passwords hashed with bcrypt |
| Hosting | Vercel for the website, Render for the server |

---

## Architecture

The website is a set of static files. Everything that changes comes from one server, and only that server talks to the database, to Cloudinary and to the mailbox.

```mermaid
flowchart TB
  visitor(["Visitor's browser<br/>React and Redux"])

  subgraph vercel["Vercel"]
    files["Website files<br/>pages and sample pictures"]
    cache["Cache for public lists"]
  end

  subgraph render["Render"]
    api["Express server<br/>/api/v1"]
  end

  db[("MongoDB Atlas")]
  cloud["Cloudinary<br/>uploaded pictures"]
  stripe["Stripe<br/>card payments"]
  mail["SMTP mailbox<br/>password links"]

  visitor -->|"opens a page"| files
  visitor -->|"/api requests"| cache
  cache -->|"passes on"| api
  api --> db
  api --> cloud
  api -->|"starts and checks payments"| stripe
  api --> mail
  visitor -->|"card details, never to the shop"| stripe
```

**Why it's built this way**

* **One address.** The browser only talks to the shop's own address, and Vercel passes `/api` on to the server (`frontend/vercel.json`). So the sign-in cookie belongs to the shop itself, and Safari keeps it.
* **Static where it can be, live where it has to be.** Product lists, categories and collections look the same to everyone, so Vercel keeps them for a minute. After that it shows the old list while it fetches the new one. The shop opens at once, even when the free server is asleep. Baskets, accounts and orders are never cached.
* **One server, not many small ones.** A shop of this size doesn't need microservices. The code is split by subject instead, into products, collections, people, orders and payments.
* **Small first visit.** The checkout, the back office and Stripe only load when they're opened.

### What happens to a request

```mermaid
flowchart TB
  A["Request"] --> B["CORS and<br/>safety headers"]
  B --> C{"Needs an<br/>account?"}
  C -->|"no"| F["Controller"]
  C -->|"yes"| D["Read the cookie,<br/>find the person"]
  D -->|"not signed in"| X["401"]
  D --> E{"Admins only?"}
  E -->|"no"| G["Read the form,<br/>up to its size limit"]
  E -->|"yes, and not an admin"| Y["403"]
  E -->|"yes, and an admin"| G
  G -->|"too large"| Z["413"]
  G --> F
  F --> H["Mongoose checks<br/>every field"]
  H --> I[("MongoDB")]
  F -->|"something went wrong"| J["One error handler,<br/>plain words"]
```

Forms with pictures are read after the server knows who is asking. Signing up is the one exception, and its form has the small limit.

---

## How it works

### Buying something

```mermaid
sequenceDiagram
  autonumber
  actor C as Customer
  participant W as Website
  participant S as Server
  participant D as MongoDB
  participant P as Stripe

  C->>W: Presses Pay
  W->>S: Which products, how many, size, colour, address
  S->>D: Looks up the prices and the stock
  alt A price has changed or something is sold out
    S-->>W: 409, nothing is charged
    W-->>C: Back to the basket, with the new price
  else Everything is right
    S->>P: Starts a payment for the server's own total
    P-->>S: Client secret
    S-->>W: Client secret
    W->>P: Card details, straight to Stripe
    P-->>W: Paid
    W->>S: Save the order for this payment
    S->>P: Is it really paid, and by this customer?
    P-->>S: Yes, and this is what was bought
    S->>D: Saves the order, then takes the stock down
    S-->>W: The order
    W-->>C: Order placed
  end
```

The server never trusts the page with money:

* The page says which products, how many, and which size and colour. The server looks up the prices, works out the total itself and checks the stock and the address, all before the card is charged.
* The total is the products, 18% GST, and ₹200 shipping up to ₹1,000. Above that, shipping is free.
* If a price has changed since something went into the basket, nothing is charged. The customer goes back to the basket and sees the new price.
* An order is only saved after the server has asked Stripe whether it's paid, and only for the customer who paid. What was bought is read from the payment, not from the page.
* One payment makes one order. If the connection drops after paying, the payment page finishes the order later without charging again.

The code is in `backend/utils/checkout.js`, `backend/controllers/paymentController.js`, `backend/controllers/orderController.js` and `frontend/src/component/Cart/Payment.js`.

### An order's life

```mermaid
stateDiagram-v2
  [*] --> Processing: paid, stock goes down
  Processing --> Shipped: packed and sent
  Shipped --> Delivered: arrived
  Processing --> Deleted: stock comes back
  Delivered --> [*]
  Deleted --> [*]
```

An order moves one step at a time. An admin can also delete orders that were already sent, but then the stock stays as it is.

### Signing in

```mermaid
sequenceDiagram
  autonumber
  actor C as Customer
  participant W as Website
  participant S as Server
  participant D as MongoDB

  C->>W: Email and password
  W->>S: POST /login
  S->>S: Too many wrong tries? Then 429
  S->>D: Finds the account
  S->>S: bcrypt compares the password
  S-->>W: Cookie that scripts can't read
  W->>S: Later requests, with the cookie
  S->>D: Is this account still there, and the cookie newer than its password?
  S-->>W: The answer, or 401
```

* **A new password signs out every other device**, because older cookies stop working.
* **A forgotten password** is replaced through a link by email. It works once, for 15 minutes, and only its hash is stored. The page gives the same answer whether the email has an account or not.

### Searching

The website loads one short list of everything in the shop (`GET /finds`) and searches it in the browser, so it answers on every letter. A word can be the start of a name, a brand, a category or a tag, and small typing mistakes are forgiven. The code is in `frontend/src/utils/finder.js`.

### Looking around without an account

On [/look-around](https://quickcart-mern.vercel.app/look-around) the whole shop runs in the visitor's own browser tab. `frontend/src/demo/desk.js` takes the server's place and answers every request with made-up orders and people, so nothing real can be seen or changed.

---

## Data

```mermaid
erDiagram
  USER ||--o{ ORDER : places
  USER }o--o{ PRODUCT : saves
  ORDER ||--|{ ORDER_ITEM : holds
  PRODUCT ||--o{ ORDER_ITEM : "is copied into"
  PRODUCT ||--o{ REVIEW : has
  USER ||--o{ REVIEW : writes
  COLLECTION }o--o{ PRODUCT : groups

  USER {
    string name
    string email "unique"
    string password "bcrypt hash"
    string role "user or admin"
    list saved "up to 100 products"
  }
  PRODUCT {
    string name
    string category "one of 13"
    number price
    number oldPrice "only on offer"
    number Stock
    list sizes
    list colors
    list images
  }
  REVIEW {
    number rating "1 to 5"
    string comment
    string answer "from the shop"
  }
  ORDER {
    string orderStatus
    number totalPrice
    string paymentId "unique"
    bool stockTaken
    date paidAt
  }
  ORDER_ITEM {
    string name
    number price
    number quantity
    string size
    string color
  }
  COLLECTION {
    string slug "unique"
    string name
    number position
    bool hidden
  }
```

Reviews are kept inside their product, and order items inside their order. An order keeps its own copy of the name, price and picture, so it still reads right after a product changes.

---

## Safety

| What could go wrong | What the shop does |
| --- | --- |
| Somebody changes a price on the page | The server uses its own prices, and checks with Stripe before it saves an order |
| Somebody guesses passwords | An account closes for 15 minutes after 10 wrong tries from one address, or 50 from everywhere |
| Somebody makes endless accounts | 20 new accounts from one address in 15 minutes, 200 in all |
| Somebody floods a mailbox | 3 password links in 15 minutes |
| Somebody sends huge uploads | Customers' forms can be 3 MB, the back office's 40 MB. Larger ones are refused before they fill the memory |
| Somebody opens another person's order | The same "not found" answer as for an order that doesn't exist |
| A script tries to read the sign-in cookie | It's httpOnly, so scripts can't |
| A search tries to slip in a database query | Only known filters are read, and every value is checked |
| Something else is sent as a picture | Only PNG, JPG, WebP, GIF and AVIF are taken, and files are skipped |

Card numbers never reach the shop's server. The live shop uses Stripe's test mode, so no real money moves.

---

## API

Every address starts with `/api/v1`.

| Who | Method and address | What it does |
| --- | --- | --- |
| Everyone | `GET /products`, `/product/:id`, `/kinds`, `/finds` | Products with filters and pages, one product, the categories, the list for the search |
| Everyone | `GET /collections`, `/collections/:slug` | The collections that can be seen |
| Everyone | `GET /reviews?id=` | A product's reviews |
| Everyone | `POST /register`, `POST /login`, `GET /logout` | New account, sign in, sign out |
| Everyone | `POST /password/forgot`, `PUT /password/reset/:token` | A new password by email |
| Customers | `GET /me`, `PUT /me/update`, `PUT /password/update` | Their own account |
| Customers | `GET /me/saved`, `PUT` or `DELETE /me/saved/:id` | Saved products |
| Customers | `GET /stripeapikey`, `POST /payment/process` | Start a payment |
| Customers | `POST /order/new`, `GET /orders/me`, `GET /order/:id` | Save and see their own orders |
| Customers | `PUT /review`, `DELETE /reviews` | Write, change or remove their own review |
| Admins | `GET /admin/numbers` | The dashboard |
| Admins | `GET /admin/products`, `POST /admin/product/new`, `PUT` or `DELETE /admin/product/:id` | Products |
| Admins | `PUT /admin/product/:id/stock`, `PUT /admin/products/offer`, `POST /admin/products/samples` | Stock, offers, sample products |
| Admins | `GET` or `POST /admin/collections`, `PUT /admin/collections/order`, `PUT` or `DELETE /admin/collections/:id` | Collections |
| Admins | `GET /admin/orders`, `PUT` or `DELETE /admin/order/:id` | Orders |
| Admins | `GET /admin/reviews`, `PUT /admin/reviews/:product/:id` | Reviews and the shop's answers |
| Admins | `GET /admin/users`, `GET`, `PUT` or `DELETE /admin/user/:id` | People and their roles |

Filters for `/products`: `keyword`, `category`, `price[gte]`, `price[lte]`, `ratings[gte]`, `offers=1`, `colours=1`, `sort` (`featured`, `newest`, `price-low`, `price-high`, `rating`) and `page`.

---

## Project Structure

```
quickcart-mern
│
├── frontend
│   ├── public/shop       pictures of the sample products
│   ├── vercel.json       passes /api on to the server, and caches public lists
│   └── src
│       ├── component     pages and their parts
│       │   ├── Admin     the back office
│       │   ├── Cart      basket, address, payment
│       │   ├── Collection, Home, Order, Product, User
│       │   ├── Route     pages only for signed-in people or admins
│       │   └── layout    header, footer, about, contact
│       ├── actions       what can happen (Redux)
│       ├── reducers      what the shop remembers (Redux)
│       ├── demo          the made-up shop for a look around
│       ├── utils         search, totals, pictures, shared hooks
│       ├── axiosIn.js    every request to the server
│       ├── store.js
│       └── App.js        every page's address
│
├── backend
│   ├── config            the database connection
│   ├── routes            addresses, and who may use them
│   ├── controllers       what each address does
│   ├── middleware        sign-in, roles, errors
│   ├── models            the data and its rules
│   ├── utils             checkout sums, limits, pictures, emails
│   ├── seed.js           sample products and collections
│   ├── app.js
│   └── server.js
│
└── docs                  style guide and pictures
```

---

## Run it on your own computer

You need Node.js 20.19 or newer, a MongoDB database, and free accounts at Stripe (use its test keys) and Cloudinary.

**1. Get the code**

```bash
git clone https://github.com/AnkitDimri4/quickcart-mern.git
cd quickcart-mern
```

**2. Settings for the server**, in `backend/.env`

| Name | What it is |
| --- | --- |
| `PORT` | `4000` |
| `DB_URI` | The address of your MongoDB database |
| `JWT_SECRET` | A long random text that signs the cookies |
| `JWT_EXPIRE` | How long a sign-in lasts, such as `7d` |
| `COOKIE_EXPIRE` | The same in days, such as `7` |
| `CLOUDINARY_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | For uploaded pictures |
| `STRIPE_SECRET_KEY` | Stripe's secret test key |
| `STRIPE_API_KEY` | Stripe's publishable test key. The website asks the server for it |
| `SMPT_HOST`, `SMPT_PORT`, `SMPT_SERVICE`, `SMPT_MAIL`, `SMPT_PASSWORD` | The mailbox that sends password links. The names are spelled this way in the code |

**3. Settings for the website**, in `frontend/.env`

```
REACT_APP_API_URL=http://localhost:4000
```

The live site doesn't need this one. It asks its own address, and `frontend/vercel.json` passes that on. A new server address goes into that file.

**4. Start the server**

```bash
cd backend
npm install
npm run dev
```

A new, empty database gets 70 sample products and 8 collections by itself.

**5. Start the website**, in a second terminal

```bash
cd frontend
npm install --legacy-peer-deps
npm start
```

It opens at `http://localhost:3000`.

**6. Get into the back office.** Make an account on the website, then change its `role` from `user` to `admin` in the `users` collection of your database. After that you can give others the key on the People page.

⚠ Never push `.env` files to GitHub. The `.gitignore` leaves them out.

---

## If the shop grows

In this order:

1. A server that never sleeps.
2. Stripe webhooks, so an order is saved even if the customer never comes back to the page after paying.
3. Holding the stock while somebody pays, so two people can't buy the last one.
4. A second copy of the server. The limits on tries then move out of its memory into a shared store.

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

